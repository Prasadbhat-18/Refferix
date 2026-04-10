import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();

  // This endpoint is intentionally lightweight: it provides deterministic ranking
  // that can later be replaced with a real AI model without changing the client.
  if (body?.type === "jobOffers") {
    const skills: string[] = Array.isArray(body?.skills) ? body.skills : [];
    const minSalary = typeof body?.minSalary === "number" ? body.minSalary : 0;
    const offers: any[] = Array.isArray(body?.offers) ? body.offers : [];

    const normalizedSkills = skills.map((s) => String(s).toLowerCase());

    const parseSalary = (salary?: string) => {
      if (!salary) return { min: 0, max: 0 };
      const text = String(salary).toLowerCase().replace(/\s/g, "");
      const numbers = text.match(/\d+(?:\.\d+)?/g) ?? [];
      const values = numbers.map((n) => Number(n)).filter((n) => Number.isFinite(n));
      if (!values.length) return { min: 0, max: 0 };
      // Heuristic: if string includes 'k', treat numbers as thousands.
      const hasK = text.includes("k");
      const multiplier = hasK ? 1000 : 1;
      const scaled = values.map((n) => n * multiplier);
      const min = Math.min(...scaled);
      const max = Math.max(...scaled);
      return { min, max };
    };

    const scored = offers
      .map((offer) => {
        const offerSkills: string[] = Array.isArray(offer?.skills) ? offer.skills : [];
        const overlap = offerSkills.filter((s) => normalizedSkills.includes(String(s).toLowerCase())).length;
        const salaryRange = parseSalary(offer?.salary);
        const salaryScore = salaryRange.max ? Math.min(1, salaryRange.max / 200000) : 0;
        const meetsMin = minSalary ? salaryRange.max >= minSalary : true;
        const score = overlap * 0.7 + salaryScore * 0.3;
        return { id: offer?.id, score, overlap, salaryRange, meetsMin };
      })
      .filter((item) => item.id && item.meetsMin)
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({
      status: "ok",
      rankedOfferIds: scored.map((s) => s.id),
    });
  }

  // Default legacy response
  return NextResponse.json({ status: "ok", input: body });
}
