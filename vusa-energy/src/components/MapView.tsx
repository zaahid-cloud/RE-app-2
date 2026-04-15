import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useProjects } from '@/hooks/useFirebase';
import L from 'leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

// Fix for default marker icon using CDN
const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: iconUrl,
    shadowUrl: shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export default function MapView() {
  const { projects, loading } = useProjects();

  if (loading) return <div>Loading map...</div>;

  const projectsWithCoords = projects.filter(p => p.coordinates);

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Project Map</h1>
        <Badge variant="secondary" className="bg-zinc-200 text-zinc-600">
          {projectsWithCoords.length} Projects Mapped
        </Badge>
      </div>

      <Card className="flex-1 overflow-hidden border-zinc-200 shadow-sm">
        <MapContainer 
          center={[-28.4793, 24.6727]} 
          zoom={6} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {projectsWithCoords.map((project) => (
            <Marker 
              key={project.id} 
              position={[project.coordinates!.lat, project.coordinates!.lng]}
            >
              <Popup>
                <div className="p-2 space-y-2">
                  <h3 className="font-bold text-zinc-900">{project.name}</h3>
                  <p className="text-xs text-zinc-500">{project.technology} • {project.capacityMW} MW</p>
                  <p className="text-xs font-medium text-emerald-600">{project.currentPhase}</p>
                  <Link 
                    to={`/projects/${project.id}`}
                    className="block text-xs text-center bg-emerald-600 text-white py-1.5 rounded hover:bg-emerald-700 transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Card>
    </div>
  );
}
