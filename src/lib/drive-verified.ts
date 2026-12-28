import updates from "@/data/drive-verified-20261228.json";

const labels: Record<string, string> = {
  website: "Website instituțional",
  dotari: "Dotări și ofertă educațională",
  proiecte: "Proiecte și programe",
  rezultate_institutionale: "Documente și evaluări instituționale",
};

export function getVerifiedDriveUpdates(siiirCode: string) {
  return updates.filter(item => item.siiirCode === siiirCode && item.status === "VERIFICAT" && item.isPublished)
    .map(item => ({ ...item, label: labels[item.field] ?? "Informație instituțională" }));
}
