export interface EssayItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  dateIso: string;
  year: string;
  category: string;
  readTime: string;
  lang: "TR" | "EN";
  paragraphs: string[];
  codeBlock?: {
    lang: string;
    code: string;
  };
  footnote?: string;
}

export const ESSAYS: EssayItem[] = [
  {
    id: "sozde-rastgele-sayilar",
    title: "Rastgeleliğin İllüzyonu: Sözde Rastgele Sayılar",
    subtitle: "Deterministik makinelerde rastgelelik ve Doğrusal Kongrüensel Üreteç (LCG) üzerine.",
    date: "2023",
    dateIso: "2023-05-14",
    year: "2023",
    category: "Computer Science",
    readTime: "3 min",
    lang: "TR",
    paragraphs: [
      "Belki Siri'den zar atmasını istemişsinizdir ya da rastgele bir değer üreten bir programla karşılaşmışsınızdır. Peki girdi ve çıktıları kesin olan bir sistemden gerçekten rastgele bir sayı elde edebilir miyiz? Elde ettiğimiz bu çıktılar aslında sadece rastgele gibi görünen ve pseudo-rastgele (sözde rastgele) olarak adlandırılan sayılardır.",
      "Pseudo-rastgele sayı üreteci (PRNG), belirli bir tohum (seed) değeri alır ve bu tohumdan yola çıkarak bir sayı dizisi oluşturur. Aynı tohum kullanıldığında üretilen sayı dizisi de aynı olur. Bu yüzden tohum değeri genellikle sistem saatinden alınır.",
      "En klasik örneklerden biri Doğrusal Kongrüensel Üreteç (LCG) algoritmasıdır: X(n+1) = (a * X(n) + c) mod m.",
    ],
    codeBlock: {
      lang: "C",
      code: `#include <stdio.h>
#include <time.h>

#define a 1103515245
#define c 12345
#define m 2147483648  // 2^31

unsigned int seed;

unsigned int lcg_rand() {
    seed = (a * seed + c) % m;
    return seed;
}`,
    },
    footnote: "Sonuç olarak deterministik yazılımda gördüğümüz çoğu rastgelelik bir illüzyondan ibarettir.",
  },
  {
    id: "bilissel-devrim",
    title: "İnsanı İnsan Yapan Devrim, Bilişsel Devrim",
    subtitle: "Dil, ortak hayal gücü ve soyut kurumların medeniyeti nasıl kurduğu üzerine notlar.",
    date: "07 Temmuz 2019",
    dateIso: "2019-07-07",
    year: "2019",
    category: "History & Ideas",
    readTime: "4 min",
    lang: "TR",
    paragraphs: [
      "Hepimizin bildiği gibi, insanlar besin piramidinin en üstünde yer almaktadır ve doğaya hükmedebilmekteyiz. Bunu sağlayan ise, 70.000 ila 30.000 yıl önce gerçekleşen ve 'Bilişsel Devrim' olarak adlandırılan yeni düşünce ve iletişim biçimlerimizdir.",
      "100.000 yıl önce gezegenimizde en az 6 farklı insan türü vardı. Ancak Homo sapiens'in kazandığı yeni beceriler sayesinde diğer türler yok olurken biz ayakta kaldık: sosyal ilişkiler hakkında daha fazla bilgi aktarabilme, karmaşık faaliyetleri planlama ve birey sayısı yüksek gruplar arasında organize olabilme.",
      "Bilişsel devrim, soyut kavramlar hakkında da konuşabilme yeteneğimizi sağladı. Dinler, mitler, devletler, şirketler gibi kavramlar fiziksel olarak var olmasalar da bizim onlara ortaklaşa inanabilmemizle var oldu.",
      "Meyve Şirketi örneğinde olduğu gibi, şirketler de insanların ortak bir şekilde onların varlığına inanmaları sayesinde var olurlar. Hukuki hakları vardır, vergi öder, mal ve mülk sahibi olabilirler; ancak fiziksel olarak somut değildirler. Tüm çalışanlar ve binalar değişse dahi şirket varlığını sürdürür, ta ki bir mahkeme kararıyla son bulana dek.",
      "Var olduklarını tartışmasız kabul ettiğimiz olgular... Aslında hepsi bizim onlara toplu bir şekilde inanabilmemizle var olan; hayal gücümüzün, devasa popülasyonlarla iş birliği yapabilmemizi sağlayarak bizi hayatta tutan ürünleri.",
    ],
    footnote: "Kaynaklar: Yuval Noah Harari (Sapiens), Robin Dunbar (Grooming, Gossip, and the Evolution of Language).",
  },
];
