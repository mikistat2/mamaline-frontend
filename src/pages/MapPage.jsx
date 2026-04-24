import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { locationService } from '../services/api';
import { MapPin, Phone, Navigation, Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const FACILITIES = [
  { name: 'Black Lion Hospital', nameAmharic: 'ጥቁር አንበሳ ሆስፒታል', type: 'hospital', lat: 9.0245, lng: 38.7578, phone: '+251111553532', distance: 1.2 },
  { name: 'St. Paul Hospital', nameAmharic: 'ቅዱስ ጳውሎስ ሆስፒታል', type: 'hospital', lat: 9.0386, lng: 38.7486, phone: '+251111277777', distance: 2.1 },
  { name: 'ANC Clinic', nameAmharic: 'ቅድመ ወሊድ ክሊኒክ', type: 'clinic', lat: 9.0198, lng: 38.7612, phone: '+251911000000', distance: 0.8 },
  { name: 'Aabet Health Center', nameAmharic: 'ዓቤት ጤና ጣቢያ', type: 'health_center', lat: 9.0312, lng: 38.7423, phone: '+251111560000', distance: 1.5 },
  { name: 'Zewditu Hospital', nameAmharic: 'ዘውዲቱ ሆስፒታል', type: 'hospital', lat: 9.0189, lng: 38.7543, phone: '+251111553311', distance: 2.8 },
];

const TYPE_ICONS = { hospital: '🏥', clinic: '🏨', health_center: '🏪' };
const TYPE_COLORS = { hospital: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300', clinic: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700', health_center: 'bg-teal-50 dark:bg-teal-900/20 text-teal-700' };

export default function MapPage() {
  const { i18n } = useTranslation();
  const [selected, setSelected] = useState(null);
  const [locating, setLocating] = useState(false);
  const [userLoc, setUserLoc] = useState(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    // Try to init Leaflet map
    const tryInitMap = () => {
      if (!window.L || !mapRef.current || mapRef.current._leaflet_id) return;
      const L = window.L;
      const center = userLoc ? [userLoc.lat, userLoc.lng] : [9.0245, 38.7469];
      const map = L.map(mapRef.current).setView(center, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '' }).addTo(map);
      FACILITIES.forEach(f => {
        L.circleMarker([f.lat, f.lng], { radius: 10, fillColor: f.type === 'hospital' ? '#e11d48' : f.type === 'clinic' ? '#7c3aed' : '#0891b2', color: 'white', weight: 2, fillOpacity: 0.9 })
          .addTo(map)
          .bindPopup(isAmharic ? f.nameAmharic : f.name)
          .on('click', () => setSelected(f));
      });
      mapInstanceRef.current = map;
    };
    const timer = setTimeout(tryInitMap, 100);
    return () => { clearTimeout(timer); if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; } };
  }, [userLoc]);

  const locate = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      pos => { setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); },
      () => { toast.error(isAmharic ? 'ቦታ ሊታወቅ አልቻለም' : 'Could not get location'); setLocating(false); }
    );
  };

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 7rem)' }}>
      <div className="px-4 pt-4 pb-2 flex items-center justify-between flex-shrink-0">
        <h1 className={`text-xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ቅርብ ጤና ጣቢያዎች' : 'Nearby Facilities'}</h1>
        <button onClick={locate} disabled={locating} className="flex items-center gap-1 bg-primary-600 text-white px-3 py-2 rounded-xl text-xs font-medium disabled:opacity-60">
          {locating ? <Loader size={13} className="animate-spin"/> : <MapPin size={13}/>} {isAmharic ? 'ቦታ' : 'Locate Me'}
        </button>
      </div>

      {/* Map container */}
      <div ref={mapRef} className="mx-4 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex-shrink-0" style={{ height: '200px', background: '#dbeafe' }}>
        <div className="flex items-center justify-center h-full text-gray-400 text-sm">
          🗺️ {isAmharic ? 'ካርታ' : 'Map loading...'}
        </div>
      </div>

      {/* Facilities list */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {FACILITIES.map((f, i) => {
          const name = isAmharic ? f.nameAmharic : f.name;
          const isSel = selected?.name === f.name;
          return (
            <div key={i} onClick={() => setSelected(isSel ? null : f)}
              className={`bg-white dark:bg-gray-800 rounded-2xl p-4 border cursor-pointer transition-all ${isSel ? 'border-primary-400 shadow-md' : 'border-gray-100 dark:border-gray-700 shadow-sm hover:border-primary-200'}`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${TYPE_COLORS[f.type] || 'bg-gray-50'}`}>
                  {TYPE_ICONS[f.type]}
                </div>
                <div className="flex-1">
                  <p className={`font-semibold text-gray-800 dark:text-white text-sm ${isAmharic ? 'font-amharic' : ''}`}>{name}</p>
                  <div className="flex gap-2 mt-0.5">
                    <span className="text-xs text-gray-400 capitalize">{f.type.replace('_',' ')}</span>
                    {f.distance && <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 px-1.5 py-0.5 rounded">{f.distance} km</span>}
                  </div>
                </div>
              </div>
              {isSel && (
                <div className="mt-3 flex gap-2 animate-slide-up">
                  {f.phone && <a href={`tel:${f.phone}`} className="flex-1 flex items-center justify-center gap-1 bg-green-500 text-white py-2 rounded-xl text-xs font-semibold hover:bg-green-600"><Phone size={12}/> {isAmharic ? 'ደውሉ' : 'Call'}</a>}
                  <a href={`https://www.openstreetmap.org/directions?to=${f.lat},${f.lng}`} target="_blank" rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1 bg-primary-600 text-white py-2 rounded-xl text-xs font-semibold hover:bg-primary-700"><Navigation size={12}/> {isAmharic ? 'አቅጣጫ' : 'Directions'}</a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
