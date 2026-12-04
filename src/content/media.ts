export interface CphiaPhoto {
  src: string;
  smallSrc: string;
  smallWidth: number;
  width: number;
  height: number;
  ratio: string;
  focus: string;
  captionEn: string;
  captionFr: string;
  altEn: string;
  altFr: string;
}

export const cphiaPhotos: CphiaPhoto[] = [
  {
    src: "/assets/news/asmi-president-ypc2026-addis-ababa.webp",
    smallSrc: "/assets/news/asmi-president-ypc2026-addis-ababa-small.webp",
    smallWidth: 401,
    width: 1152,
    height: 1536,
    ratio: "3 / 4",
    focus: "50% 28%",
    captionEn: "ASMI-Cameroun President at the Youth Pre-Conference 2026 venue in Addis Ababa.",
    captionFr: "Le président d’ASMI-Cameroun au lieu de la préconférence des jeunes 2026 à Addis-Abeba.",
    altEn: "ASMI-Cameroun President at the Youth Pre-Conference 2026 venue in Addis Ababa",
    altFr: "Le président d’ASMI-Cameroun au lieu de la préconférence des jeunes 2026 à Addis-Abeba",
  },
  {
    src: "/assets/news/asmi-president-african-union-addis-ababa-2026.webp",
    smallSrc: "/assets/news/asmi-president-african-union-addis-ababa-2026-small.webp",
    smallWidth: 401,
    width: 1152,
    height: 1536,
    ratio: "3 / 4",
    focus: "50% 30%",
    captionEn: "ASMI-Cameroun President at the African Union headquarters in Addis Ababa during the CPHIA 2026 engagement.",
    captionFr: "Le président d’ASMI-Cameroun au siège de l’Union africaine à Addis-Abeba lors de sa participation à la CPHIA 2026.",
    altEn: "ASMI-Cameroun President at the African Union headquarters in Addis Ababa",
    altFr: "Le président d’ASMI-Cameroun au siège de l’Union africaine à Addis-Abeba",
  },
  {
    src: "/assets/news/asmi-president-flags-addis-ababa-2026.webp",
    smallSrc: "/assets/news/asmi-president-flags-addis-ababa-2026-small.webp",
    smallWidth: 410,
    width: 1200,
    height: 1536,
    ratio: "25 / 32",
    focus: "50% 32%",
    captionEn: "ASMI-Cameroun President with flags of African countries in Addis Ababa during CPHIA 2026.",
    captionFr: "Le président d’ASMI-Cameroun devant les drapeaux de pays africains à Addis-Abeba lors de la CPHIA 2026.",
    altEn: "ASMI-Cameroun President with flags of African countries in Addis Ababa",
    altFr: "Le président d’ASMI-Cameroun devant les drapeaux de pays africains à Addis-Abeba",
  },
];

export const cphiaArticlePhotos = [cphiaPhotos[1], cphiaPhotos[2], cphiaPhotos[0]];

export function newsImageSrcSet(path: string) {
  const photo = cphiaPhotos.find((item) => item.src === path);
  return photo ? `${photo.smallSrc} ${photo.smallWidth}w, ${photo.src} ${photo.width}w` : responsiveTeamSrcSet(path);
}

export function newsImageOrientation(path: string) {
  return cphiaPhotos.some((item) => item.src === path) ? "image-portrait" : "image-landscape";
}


const teamAssetRoot = "/assets/team/asmi-cameroun-";
const teamWidths: Record<string, number[]> = {
  "leadership-portrait-2026-01": [640, 864],
  "stop-human-trafficking-polo-2026-01": [640, 1024, 1536],
  "stop-human-trafficking-polo-2026-02": [640, 1024, 1536],
  "stop-human-trafficking-polo-2026-03": [640, 1024, 1536],
  "team-general-assembly-2026-01": [640, 1024, 1536],
  "team-general-assembly-2026-02": [640, 1024, 1536],
  "team-general-assembly-2026-03": [640, 1024, 1536],
  "team-institutional-documents-2026-01": [640, 1024, 1536],
  "team-institutional-documents-2026-02": [640, 1024, 1536],
};

export function responsiveTeamSrcSet(path: string) {
  const match = path.match(/\/assets\/team\/asmi-cameroun-(.+)-\d+w\.webp$/);
  if (!match) return undefined;
  const widths = teamWidths[match[1]];
  return widths?.map((width) => {
    const filename = match[1] === "team-institutional-documents-2026-02" && width === 1536
      ? `${match[1]}-large.webp`
      : `${match[1]}-${width}w.webp`;
    return `${teamAssetRoot}${filename} ${width}w`;
  }).join(", ");
}

export interface GalleryImage {
  src: string;
  srcSet?: string;
  width: number;
  height: number;
  ratio: string;
  focus: string;
  en: string;
  fr: string;
  altEn: string;
  altFr: string;
}

function teamGalleryImage(stem: string, width: number, height: number, ratio: string, en: string, fr: string, altEn: string, altFr: string, focus = "50% 50%"): GalleryImage {
  const src = `${teamAssetRoot}${stem}-1024w.webp`;
  return { src, srcSet: responsiveTeamSrcSet(src), width, height, ratio, focus, en, fr, altEn, altFr };
}

const assemblyAltEn = "ASMI-Cameroun team members during the September 2026 General Assembly in Nkongsamba";
const assemblyAltFr = "Membres de l’équipe d’ASMI-Cameroun pendant l’Assemblée générale de septembre 2026 à Nkongsamba";
const documentsAltEn = "ASMI-Cameroun team members holding institutional documents during the September 2026 General Assembly";
const documentsAltFr = "Membres d’ASMI-Cameroun tenant des documents institutionnels pendant l’Assemblée générale de septembre 2026";
const preventionAltEn = "ASMI-Cameroun team members wearing official Stop Human Trafficking polos";
const preventionAltFr = "Membres d’ASMI-Cameroun portant les polos officiels Stop Human Trafficking";

export const institutionalGallery: GalleryImage[] = [
  teamGalleryImage("team-general-assembly-2026-01", 1024, 683, "3 / 2", "General Assembly · Nkongsamba", "Assemblée générale · Nkongsamba", assemblyAltEn, assemblyAltFr, "50% 46%"),
  teamGalleryImage("team-general-assembly-2026-02", 1024, 576, "16 / 9", "General Assembly · Institutional team", "Assemblée générale · Équipe institutionnelle", assemblyAltEn, assemblyAltFr),
  teamGalleryImage("team-general-assembly-2026-03", 1024, 768, "4 / 3", "General Assembly · September 2026", "Assemblée générale · Septembre 2026", assemblyAltEn, assemblyAltFr, "50% 44%"),
  teamGalleryImage("team-institutional-documents-2026-01", 1024, 576, "16 / 9", "Institutional documents · General Assembly", "Documents institutionnels · Assemblée générale", documentsAltEn, documentsAltFr),
  teamGalleryImage("team-institutional-documents-2026-02", 1024, 576, "16 / 9", "Institutional records · General Assembly", "Documents institutionnels · Assemblée générale", documentsAltEn, documentsAltFr),
  teamGalleryImage("stop-human-trafficking-polo-2026-01", 1024, 576, "16 / 9", "Prevention messaging · Data, prevention, protection", "Message de prévention · Données, prévention, protection", preventionAltEn, preventionAltFr),
  teamGalleryImage("stop-human-trafficking-polo-2026-02", 1024, 576, "16 / 9", "Stop Human Trafficking · Prevention messaging", "Stop Human Trafficking · Message de prévention", preventionAltEn, preventionAltFr),
  teamGalleryImage("stop-human-trafficking-polo-2026-03", 1024, 576, "16 / 9", "Stop Human Trafficking · Data, prevention, protection", "Stop Human Trafficking · Données, prévention, protection", preventionAltEn, preventionAltFr),
  ...cphiaPhotos.map((photo) => ({
    src: photo.src,
    srcSet: `${photo.smallSrc} ${photo.smallWidth}w, ${photo.src} ${photo.width}w`,
    width: photo.width,
    height: photo.height,
    ratio: photo.ratio,
    focus: photo.focus,
    en: photo.captionEn,
    fr: photo.captionFr,
    altEn: photo.altEn,
    altFr: photo.altFr,
  })),
];

export const generalAssemblyPhotos = institutionalGallery.slice(0, 3);
export const institutionalDocumentPhotos = institutionalGallery.slice(3, 5);
export const preventionPhotos = institutionalGallery.slice(5, 8);
export const aboutPhotoRecord = [...generalAssemblyPhotos.slice(1), ...institutionalDocumentPhotos];

