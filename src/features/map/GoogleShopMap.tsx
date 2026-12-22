/// <reference types="google.maps" />
import { useEffect, useRef } from 'react'
import { APIProvider, AdvancedMarker, ColorScheme, Map, useMap } from '@vis.gl/react-google-maps'
import type { ShopSummary } from '@/types'
import { cn } from '@/lib/utils'
import { USER_LOCATION } from '@/mocks/shops'
import { useResolvedTheme, useT } from '@/i18n'
import type { ShopMapProps } from './ShopMap'
import { ShopInfoCard, ShopPill, UserDot } from './MapParts'

const MAP_ID = (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined) || 'DEMO_MAP_ID'
const PADDING = { top: 90, bottom: 50, left: 60, right: 60 }

/** Keeps the camera in sync with the result list and the selection. */
function CameraSync({ shops, selectedId }: { shops: ShopSummary[]; selectedId: string | null }) {
  const map = useMap()
  const shopsKey = shops.map((s) => s.id).join('|')
  const shopsRef = useRef(shops)
  shopsRef.current = shops
  const selectedRef = useRef(selectedId)
  selectedRef.current = selectedId

  useEffect(() => {
    if (!map) return
    const list = shopsRef.current
    const sel = list.find((s) => s.id === selectedRef.current)
    if (sel) return focus(map, sel)
    if (list.length === 0) return
    const bounds = new google.maps.LatLngBounds()
    list.forEach((s) => bounds.extend({ lat: s.lat, lng: s.lng }))
    map.fitBounds(bounds, PADDING)
    const l = google.maps.event.addListenerOnce(map, 'idle', () => {
      if ((map.getZoom() ?? 0) > 14) map.setZoom(14)
    })
    return () => l.remove()
  }, [map, shopsKey])

  useEffect(() => {
    if (!map || !selectedId) return
    const sel = shopsRef.current.find((s) => s.id === selectedId)
    if (sel) focus(map, sel)
  }, [map, selectedId])

  return null
}

function focus(map: google.maps.Map, shop: ShopSummary) {
  if ((map.getZoom() ?? 0) < 13) map.setZoom(14)
  map.panTo({ lat: shop.lat, lng: shop.lng })
  // Leave room above the marker for the info card.
  google.maps.event.addListenerOnce(map, 'idle', () => map.panBy(0, -90))
}

export function GoogleShopMap({
  apiKey,
  shops,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  className,
}: ShopMapProps & { apiKey: string }) {
  const theme = useResolvedTheme()
  const t = useT()
  const selected = shops.find((s) => s.id === selectedId) ?? null

  return (
    <div className={cn('relative h-full w-full overflow-hidden rounded-[inherit]', className)}>
      <APIProvider apiKey={apiKey}>
        <Map
          key={theme}
          mapId={MAP_ID}
          colorScheme={theme === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT}
          defaultCenter={{ lat: USER_LOCATION.lat, lng: USER_LOCATION.lng }}
          defaultZoom={8}
          disableDefaultUI
          zoomControl
          clickableIcons={false}
          gestureHandling="greedy"
          onClick={() => onSelect(null)}
          className="h-full w-full"
        >
          <CameraSync shops={shops} selectedId={selectedId} />

          <AdvancedMarker position={{ lat: USER_LOCATION.lat, lng: USER_LOCATION.lng }} anchorLeft="-8px" anchorTop="-8px" zIndex={1}>
            <UserDot label={t('Ești aici', 'You are here')} />
          </AdvancedMarker>

          {shops.map((shop) => {
            const isSel = shop.id === selectedId
            const isHover = shop.id === hoveredId
            return (
              <AdvancedMarker
                key={shop.id}
                position={{ lat: shop.lat, lng: shop.lng }}
                zIndex={isSel ? 1000 : isHover ? 900 : 10}
                title={shop.name}
              >
                <ShopPill
                  shop={shop}
                  active={isSel || isHover}
                  onClick={() => onSelect(shop.id)}
                  onHover={(h) => onHover?.(h ? shop.id : null)}
                />
              </AdvancedMarker>
            )
          })}

          {selected && (
            <AdvancedMarker
              key={`card-${selected.id}`}
              position={{ lat: selected.lat, lng: selected.lng }}
              zIndex={2000}
            >
              <div className="pb-12">
                <ShopInfoCard shop={selected} onClose={() => onSelect(null)} />
              </div>
            </AdvancedMarker>
          )}
        </Map>
      </APIProvider>
    </div>
  )
}
