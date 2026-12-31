import { HeaderAboutButton } from "@/components/HeaderAboutButton";
import { IbarakiMap } from "@/components/IbarakiMap";
import { PIN_DATA } from "@/lib/pins";

const buildJsonLd = (): string => {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "さしまっぷ",
        description:
          "茨城ご当地VTuber「茶芝間ティー（さしまてぃー）」による、茨城県の観光スポット紹介マップです。",
        inLanguage: "ja",
      },
      {
        "@type": "ItemList",
        name: "茨城県の観光スポット一覧",
        itemListElement: PIN_DATA.map((pin, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "TouristAttraction",
            name: pin.name,
            ...(pin.description !== undefined
              ? { description: pin.description }
              : {}),
            ...(pin.address !== undefined ? { address: pin.address } : {}),
            geo: {
              "@type": "GeoCoordinates",
              latitude: pin.position.lat,
              longitude: pin.position.lng,
            },
            ...(pin.url !== undefined ? { url: pin.url } : {}),
          },
        })),
      },
    ],
  };

  return JSON.stringify(structuredData).replaceAll("<", "\\u003c");
};

export default function Home() {
  const jsonLd = buildJsonLd();

  return (
    <div className="w-full h-full overflow-hidden">
      <script type="application/ld+json">{jsonLd}</script>
      <header
        className="
          fixed top-0 left-0 right-0 z-10 rounded-lg
          m-2 px-2 py-1 text-black bg-white/80 shadow-md
          grid grid-cols-[auto_1fr_auto] gap-2 items-baseline
        "
      >
        <h1 className="text-xl">さしまっぷ</h1>
        <p className="text-xs text-black/75">茨城県の観光スポット紹介マップ</p>
        <HeaderAboutButton />
      </header>
      <main className="w-full h-full">
        <IbarakiMap pins={PIN_DATA} />
      </main>
    </div>
  );
}
