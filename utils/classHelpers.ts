export const ageClass = (age: number | string): string => {
  const a = Number(age);
  if (!Number.isFinite(a)) return "text-gray-800 font-semibold";
  if (a < 20) return "text-red-600 font-semibold";
  if (a < 30) return "text-orange-600 font-semibold";
  if (a < 40) return "text-yellow-600 font-semibold";
  if (a < 50) return "text-green-600 font-semibold";
  if (a < 60) return "text-blue-600 font-semibold";
  if (a < 70) return "text-indigo-600 font-semibold";
  return "text-purple-700 font-semibold";
};

export const relationClass = (r: string): string => {
  const key = (r || "").toLowerCase();
  if (key === "wife") return "text-pink-600 font-semibold";
  if (key === "friend") return "text-green-600 font-semibold";
  if (key === "sibling") return "text-blue-600 font-semibold";
  if (key === "parent") return "text-red-600 font-semibold";
  return "text-gray-800 font-semibold";
};

export const genderClass = (g: string): string => {
  const key = (g || "").toLowerCase();
  if (key === "female") return "text-pink-700 font-semibold";
  return "text-blue-700 font-semibold";
};
