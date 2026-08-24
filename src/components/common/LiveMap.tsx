import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Incident, Shelter, RescueTeam, DisasterZone } from '../../types.js';
import { Layers, Maximize2, Shield, AlertTriangle, Home, Compass, MapPin } from 'lucide-react';

interface LiveMapProps {
  incidents: Incident[];
  shelters: Shelter[];
  rescueTeams: RescueTeam[];
  disasterZones?: DisasterZone[];
  selectedIncident?: Incident | null;
  onSelectIncident?: (incident: Incident) => void;
  height?: string;
  focusCoordinates?: [number, number]; // [lng, lat]
}

export const LiveMap: React.FC<LiveMapProps> = ({
  incidents,
  shelters,
  rescueTeams,
  disasterZones = [],
  selectedIncident,
  onSelectIncident,
  height = '500px',
  focusCoordinates
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [showIncidents, setShowIncidents] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showTeams, setShowTeams] = useState(true);
  const [showZones, setShowZones] = useState(true);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Default center on Chennai / Adyar Sector 4
    const map = L.map(mapContainerRef.current, {
      center: [13.0827, 80.25],
      zoom: 13,
      zoomControl: false,
      attributionControl: false
    });

    // Add Light CartoDB Voyager Tiles (crisp, modern, human-centered)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(map);

    // Zoom control at bottom right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(mapContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Center focus if focusCoordinates or selectedIncident changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (focusCoordinates) {
      const [lng, lat] = focusCoordinates;
      mapInstanceRef.current.flyTo([lat, lng], 15, { duration: 0.8 });
    } else if (selectedIncident) {
      const [lng, lat] = selectedIncident.location.coordinates;
      mapInstanceRef.current.flyTo([lat, lng], 15, { duration: 0.8 });
    }
  }, [focusCoordinates, selectedIncident]);

  // Update Layers & Clean Light Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !layerGroupRef.current) return;
    const lg = layerGroupRef.current;
    lg.clearLayers();

    // 1. Draw Inundation Hazard Zones (Polygons)
    if (showZones && disasterZones.length > 0) {
      disasterZones.forEach(zone => {
        const latLngs = zone.polygon.coordinates[0].map(
          ([lng, lat]) => [lat, lng] as [number, number]
        );
        const poly = L.polygon(latLngs, {
          color: '#e11d48',
          weight: 2,
          fillColor: '#f43f5e',
          fillOpacity: 0.12,
          dashArray: '6, 6'
        });

        poly.bindPopup(`
          <div style="font-family: inherit; padding: 4px; min-width: 170px;">
            <div style="color: #be123c; font-weight: 800; font-size: 13px;">⚠️ ${zone.name}</div>
            <div style="color: #475569; font-size: 11px; margin-top: 4px;">Severity: <b style="color: #e11d48;">${zone.severity}</b></div>
            <div style="color: #64748b; font-size: 11px; margin-top: 2px;">Active emergency evacuation zone</div>
          </div>
        `);
        lg.addLayer(poly);
      });
    }

    // 2. Draw Relief Shelters
    if (showShelters) {
      shelters.forEach(s => {
        const [lng, lat] = s.location.coordinates;
        const isNearCap = s.occupancyPercentage >= 90;
        const color = isNearCap ? '#d97706' : '#059669';

        const shelterIcon = L.divIcon({
          className: 'custom-shelter-marker',
          html: `
            <div style="background: #ffffff; width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2.5px solid ${color}; box-shadow: 0 4px 10px rgba(0,0,0,0.12); cursor: pointer;">
              <span style="font-size: 15px;">🏕️</span>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const marker = L.marker([lat, lng], { icon: shelterIcon });
        marker.bindPopup(`
          <div style="font-family: inherit; min-width: 190px; padding: 4px;">
            <div style="color: #0f172a; font-weight: 800; font-size: 13px;">${s.name}</div>
            <div style="color: #64748b; font-size: 11px; margin-top: 2px;">${s.address}</div>
            <div style="margin-top: 8px; display: flex; justify-content: space-between; font-size: 11px;">
              <span style="color: #475569;">Occupancy:</span>
              <b style="color: ${color};">${s.currentOccupancy} / ${s.totalCapacity} (${s.occupancyPercentage}%)</b>
            </div>
            <div style="margin-top: 4px; background: #e2e8f0; height: 6px; border-radius: 3px; overflow: hidden;">
              <div style="background: ${color}; width: ${s.occupancyPercentage}%; height: 100%;"></div>
            </div>
            ${
              isNearCap && s.diversionTargetName
                ? `<div style="margin-top: 6px; padding: 4px 6px; background: #fef3c7; border: 1px solid #fde68a; border-radius: 6px; color: #92400e; font-size: 10px;">⚠️ Automated Diversion: Directing to <b>${s.diversionTargetName}</b></div>`
                : ''
            }
          </div>
        `);
        lg.addLayer(marker);
      });
    }

    // 3. Draw Rescue Teams
    if (showTeams) {
      rescueTeams.forEach(t => {
        const [lng, lat] = t.location.coordinates;
        const isBusy = t.activeMissionsCount > 0;
        const color = isBusy ? '#7c3aed' : '#0284c7';

        const teamIcon = L.divIcon({
          className: 'custom-team-marker',
          html: `
            <div style="background: #0f172a; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2.5px solid #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.18); cursor: pointer;">
              <span style="font-size: 13px; color: #ffffff;">⚡</span>
            </div>
          `,
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        });

        const marker = L.marker([lat, lng], { icon: teamIcon });
        marker.bindPopup(`
          <div style="font-family: inherit; min-width: 180px; padding: 4px;">
            <div style="color: #0f172a; font-weight: 800; font-size: 13px;">${t.name}</div>
            <div style="color: #64748b; font-size: 11px;">Lead: ${t.leaderName} (${t.contactNumber})</div>
            <div style="margin-top: 6px; font-size: 11px; color: #334155;">
              Status: <b style="color: ${color};">${t.status}</b> (${t.activeMissionsCount} active tasks)
            </div>
            <div style="margin-top: 4px; font-size: 10px; color: #64748b;">
              Caps: ${t.capabilities.join(', ')}
            </div>
          </div>
        `);
        lg.addLayer(marker);
      });
    }

    // 4. Draw Incidents & Distress Beacons
    if (showIncidents) {
      incidents.forEach(inc => {
        const [lng, lat] = inc.location.coordinates;
        const isSelected = selectedIncident?.id === inc.id;
        const isCritical = inc.priorityClassification === 'CRITICAL';
        const isPending = inc.status === 'PENDING';

        let markerColor = '#10b981';
        if (inc.priorityClassification === 'CRITICAL') markerColor = '#e11d48';
        else if (inc.priorityClassification === 'HIGH') markerColor = '#f59e0b';
        else if (inc.priorityClassification === 'MEDIUM') markerColor = '#0284c7';

        const size = isSelected ? 36 : isCritical ? 30 : 26;
        const pulseClass = isCritical && isPending ? 'pulse-critical' : '';

        const incIcon = L.divIcon({
          className: 'custom-inc-marker',
          html: `
            <div class="${pulseClass}" style="background: ${markerColor}; width: ${size}px; height: ${size}px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: ${isSelected ? '3px solid #0f172a' : '2px solid #ffffff'}; box-shadow: 0 3px 8px rgba(0,0,0,0.2); cursor: pointer; transition: transform 0.2s;">
              <span style="color: #ffffff; font-weight: 800; font-size: ${size > 28 ? '11px' : '10px'}; font-family: monospace;">${inc.priorityScore}</span>
            </div>
          `,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2]
        });

        const marker = L.marker([lat, lng], { icon: incIcon });

        marker.on('click', () => {
          if (onSelectIncident) {
            onSelectIncident(inc);
          }
        });

        marker.bindPopup(`
          <div style="font-family: inherit; min-width: 210px; padding: 4px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-family: monospace; font-size: 11px; font-weight: 700; color: #64748b;">${inc.incidentCode}</span>
              <span style="background: ${markerColor}15; color: ${markerColor}; border: 1px solid ${markerColor}30; padding: 1px 6px; border-radius: 4px; font-weight: 700; font-size: 10px;">${inc.priorityClassification} (${inc.priorityScore})</span>
            </div>
            <div style="color: #0f172a; font-weight: 800; font-size: 13px; margin-top: 4px;">${inc.emergencyType} • ${inc.affectedPeople.total} Stranded</div>
            <div style="color: #64748b; font-size: 11px; margin-top: 2px;">${inc.address}</div>
            <div style="color: #334155; font-size: 11px; margin-top: 6px; line-height: 1.3;">${inc.description.slice(0, 100)}...</div>
            <div style="margin-top: 8px; display: flex; justify-content: space-between; font-size: 10px; color: #64748b; border-top: 1px solid #f1f5f9; pt-2;">
              <span>Status: <b style="color: #0f172a;">${inc.status}</b></span>
              ${inc.assignedTeamName ? `<span style="color: #0284c7; font-weight: 600;">Assigned: ${inc.assignedTeamName}</span>` : ''}
            </div>
          </div>
        `);

        lg.addLayer(marker);

        // If assigned, draw a clean route line to the rescue team
        if (inc.assignedTeamId) {
          const team = rescueTeams.find(t => t.id === inc.assignedTeamId);
          if (team) {
            const [tLng, tLat] = team.location.coordinates;
            const routeLine = L.polyline(
              [
                [tLat, tLng],
                [lat, lng]
              ],
              {
                color: '#0284c7',
                weight: 2.5,
                dashArray: '6, 6',
                opacity: 0.8
              }
            );
            lg.addLayer(routeLine);
          }
        }
      });
    }
  }, [
    incidents,
    shelters,
    rescueTeams,
    disasterZones,
    selectedIncident,
    showIncidents,
    showShelters,
    showTeams,
    showZones,
    onSelectIncident
  ]);

  const resetView = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([13.0827, 80.25], 13, { duration: 0.8 });
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm">
      {/* Map Container */}
      <div ref={mapContainerRef} style={{ height, width: '100%' }} />

      {/* Floating Layer Controls */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 p-1.5 backdrop-blur-md text-xs shadow-sm">
        <div className="flex items-center gap-1 px-2 py-1 font-bold text-slate-700">
          <Layers className="h-3.5 w-3.5 text-slate-500" />
          <span className="hidden sm:inline">GIS Layers:</span>
        </div>

        <button
          onClick={() => setShowIncidents(!showIncidents)}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
            showIncidents
              ? 'bg-rose-50 border border-rose-200 text-rose-700'
              : 'bg-slate-50 text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="h-3 w-3" />
          <span>Incidents ({incidents.length})</span>
        </button>

        <button
          onClick={() => setShowShelters(!showShelters)}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
            showShelters
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              : 'bg-slate-50 text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className="h-3 w-3" />
          <span>Shelters ({shelters.length})</span>
        </button>

        <button
          onClick={() => setShowTeams(!showTeams)}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
            showTeams
              ? 'bg-sky-50 border border-sky-200 text-sky-700'
              : 'bg-slate-50 text-slate-500 hover:text-slate-800'
          }`}
        >
          <Shield className="h-3 w-3" />
          <span>Teams ({rescueTeams.length})</span>
        </button>

        <button
          onClick={() => setShowZones(!showZones)}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
            showZones
              ? 'bg-amber-50 border border-amber-200 text-amber-800'
              : 'bg-slate-50 text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className="h-3 w-3" />
          <span>Hazard Area</span>
        </button>

        <button
          onClick={resetView}
          title="Reset Map Center View"
          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Clean Light Map Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] rounded-xl border border-slate-200/90 bg-white/95 p-2.5 backdrop-blur-md text-[11px] text-slate-700 shadow-sm hidden sm:block">
        <div className="font-bold text-slate-800 uppercase tracking-wider mb-1.5 text-[10px]">Map Legend</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
            <span>Critical Triage (&gt;80)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span>High Priority (&gt;60)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            <span>Medium Priority</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded bg-emerald-600" />
            <span>Relief Shelter</span>
          </div>
        </div>
      </div>
    </div>
  );
};
