import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Search, MapPin, Instagram, Globe, Phone } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { supabase } from '../lib/supabase';

// Fix nativo para el ícono por defecto de Leaflet en React (evita problemas de rutas)
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

type GymMapProps = {
  onGymClick?: (gymId: string) => void;
};

export function GymMap({ onGymClick }: GymMapProps) {
  const [gyms, setGyms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGym, setSelectedGym] = useState<any>(null);

  // Coordenadas centrales (Mendoza, Argentina)
  const defaultCenter: [number, number] = [-32.8908, -68.8272];

  useEffect(() => {
    supabase.from('gyms').select('*').then(({ data }) => {
      if (data) setGyms(data);
      setLoading(false);
    });
  }, []);

  const filteredGyms = useMemo(() => {
    return gyms.filter(gym => 
      gym.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (gym.address && gym.address.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [gyms, searchTerm]);

  if (loading) {
    return <div className="flex items-center justify-center h-[300px] text-primary italic font-bold">Cargando mapa...</div>;
  }

  function MapController({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
      if (center) map.setView(center, 14, { animate: true });
    }, [center, map]);
    return null;
  }

  return (
    <div className="w-full h-[500px] rounded-3xl overflow-hidden border border-white/10 relative z-0 shadow-2xl bg-surface-container-low">
      {/* Buscador Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] pointer-events-none">
        <div className="max-w-md mx-auto pointer-events-auto">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Buscar gimnasio por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0e0e0e]/90 backdrop-blur-xl border border-white/10 rounded-2xl py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-primary/50 shadow-2xl transition-all"
            />
          </div>
        </div>
      </div>

      <MapContainer center={defaultCenter} zoom={12} className="w-full h-full" zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {selectedGym && (
          <MapController center={[selectedGym.lat || -32.8908, selectedGym.lng || -68.8272]} />
        )}

        {filteredGyms.map((gym) => {
          const lat = gym.lat || -32.8908 + (Math.random() - 0.5) * 0.05;
          const lng = gym.lng || -68.8272 + (Math.random() - 0.5) * 0.05;

          return (
            <Marker 
              key={gym.id} 
              position={[lat, lng]}
              eventHandlers={{
                click: () => setSelectedGym(gym)
              }}
            >
              <Popup className="gym-popup">
                <div className="p-1 min-w-[180px]">
                  {gym.logo_url && (
                    <img src={gym.logo_url} alt={gym.name} className="w-full h-20 object-contain mb-3 bg-white/5 rounded-lg" />
                  )}
                  <h3 className="font-black uppercase text-base mb-1 text-black leading-tight">{gym.name}</h3>
                  <div className="flex items-center gap-1.5 text-black/60 mb-3">
                    <MapPin size={10} />
                    <span className="text-[10px] font-bold uppercase tracking-tight truncate">{gym.address || 'Ubicación Mendoza'}</span>
                  </div>
                  
                  <div className="flex gap-2 mb-4">
                    {gym.instagram_url && (
                      <a href={gym.instagram_url} target="_blank" className="p-2 bg-black/5 rounded-lg text-black hover:bg-black/10">
                        <Instagram size={14} />
                      </a>
                    )}
                    {gym.website_url && (
                      <a href={gym.website_url} target="_blank" className="p-2 bg-black/5 rounded-lg text-black hover:bg-black/10">
                        <Globe size={14} />
                      </a>
                    )}
                    {gym.phone && (
                      <a href={`tel:${gym.phone}`} className="p-2 bg-black/5 rounded-lg text-black hover:bg-black/10">
                        <Phone size={14} />
                      </a>
                    )}
                  </div>

                  <button 
                    onClick={() => onGymClick?.(gym.id)}
                    className="w-full bg-[#0e0e0e] text-[#CAFD00] font-black uppercase text-[10px] tracking-widest py-3 rounded-xl active:scale-95 transition-all shadow-lg"
                  >
                    Ver Atletas y Récords
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
