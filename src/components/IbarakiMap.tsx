"use client";

import {
  AdvancedMarker,
  APIProvider,
  Map as MapBase,
  Pin,
} from "@vis.gl/react-google-maps";
import { useState } from "react";
import { MapDetailModal } from "@/components/MapDetailModal";
import { MapFilter } from "@/components/MapFilter";
import {
  PIN_CATEGORY_META,
  PIN_TYPES,
  type PinData,
  type PinType,
} from "@/types/pin";

type IbarakiMapProps = {
  readonly pins: readonly PinData[];
};

const DEFAULT_CENTER = {
  lat: 36.37091659865136,
  lng: 140.47630417531485,
} as const;

const DEFAULT_ZOOM = 10;

export const IbarakiMap = ({ pins }: IbarakiMapProps) => {
  const [openModalData, setOpenModalData] = useState<PinData | null>(null);
  const [filterValues, setFilterValues] = useState<PinType[]>(() => [
    ...PIN_TYPES,
  ]);
  const activeFilterSet = new Set(filterValues);

  return (
    <>
      {/* マップ */}
      <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAP_API_KEY ?? ""}>
        <MapBase
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={DEFAULT_ZOOM}
          gestureHandling="greedy"
          mapId={process.env.NEXT_PUBLIC_GOOGLE_MAP_ID ?? "DEMO_MAP_ID"}
          disableDefaultUI
        >
          {pins.map(
            (data) =>
              activeFilterSet.has(data.type) && (
                <AdvancedMarker
                  key={`${data.name}-${data.type}-${data.position.lat}-${data.position.lng}`}
                  position={data.position}
                  title={data.name}
                  onClick={() => setOpenModalData(data)}
                >
                  <Pin
                    background={PIN_CATEGORY_META[data.type].pinColor}
                    borderColor="#000000"
                    glyphSrc="/glyph.png"
                  />
                </AdvancedMarker>
              ),
          )}
        </MapBase>
      </APIProvider>

      {/* 絞り込み */}
      <MapFilter value={filterValues} onValueChange={setFilterValues} />

      {/* 詳細モーダル */}
      <MapDetailModal
        open={openModalData !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOpenModalData(null);
          }
        }}
        pin={openModalData}
      />
    </>
  );
};
