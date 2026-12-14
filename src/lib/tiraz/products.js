import ivory from "@/assets/ivory.asset.json";
import wine from "@/assets/wine.asset.json";
import olive from "@/assets/olive.asset.json";
export const products = [
  {
    id: "bethlehem",
    name: "The Bethlehem Dress",
    ar: "فستان بيت لحم",
    price: 320,
    image: ivory.url,
    color: "ivory",
    fabric: "Linen",
    category: "Everyday",
    tag: "Signature piece",
    tagAr: "قطعة مميزة",
    description: "Ivory linen, woven with stories of home.",
    descriptionAr: "كتان عاجي، تنسج فيه حكايات الوطن.",
    detail:
      "A flowing A-line silhouette in breathable ivory linen. Intricate burgundy Tatreez frames the chest and cuffs, a quiet tribute to Bethlehem’s rich textile heritage.",
    detailAr:
      "قصة واسعة من الكتان العاجي مع تطريز عنابي دقيق على الصدر والأكمام، تحية هادئة لتراث بيت لحم الغني.",
  },
  {
    id: "ramallah",
    name: "The Ramallah Gown",
    ar: "ثوب رام الله",
    price: 480,
    image: wine.url,
    color: "burgundy",
    fabric: "Velvet",
    category: "Occasion",
    tag: "Atelier favorite",
    tagAr: "اختيار الأتيليه",
    description: "Rich burgundy. A golden touch of tradition.",
    descriptionAr: "عنابي غني ولمسة ذهبية من التراث.",
    detail:
      "Deep burgundy velvet meets luminous gold embroidery. A graceful traditional silhouette with generous sleeves, made for celebrations and moments worth remembering.",
    detailAr:
      "مخمل عنابي غني يلتقي بالتطريز الذهبي. قصة تقليدية أنيقة وأكمام واسعة، للمناسبات واللحظات التي تستحق الذكرى.",
  },
  {
    id: "olive",
    name: "The Olive Grove Dress",
    ar: "فستان بستان الزيتون",
    price: 360,
    image: olive.url,
    color: "olive",
    fabric: "Linen",
    category: "Everyday",
    tag: "New collection",
    tagAr: "المجموعة الجديدة",
    description: "Earthy olive. Naturally, beautifully you.",
    descriptionAr: "زيتوني دافئ، جمال طبيعي يشبهكِ.",
    detail:
      "Inspired by the olive groves of Palestine, this linen dress pairs an easy modern silhouette with antique-gold cross-stitch embroidery. Understated, tactile, and timeless.",
    detailAr:
      "مستوحى من بساتين الزيتون الفلسطينية، يجمع هذا الفستان الكتاني بين قصة عصرية وتطريز ذهبي عتيق، ببساطة خالدة.",
  },
];
