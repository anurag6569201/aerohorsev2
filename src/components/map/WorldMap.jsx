import React, { useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Line,
  ZoomableGroup,
} from "react-simple-maps";

import worldMesh from "./world-countries.topo.json";

const PROJECTION_CONFIG = {
  scale: 200,
  center: [0, 20],
};

// Global city nodes — only dots, no labels, no icons
const WORLD_CITIES = [
  { id: 'nyc',  coordinates: [-74.0,  40.7] },
  { id: 'lon',  coordinates: [ -0.1,  51.5] },
  { id: 'par',  coordinates: [  2.3,  48.8] },
  { id: 'ber',  coordinates: [ 13.4,  52.5] },
  { id: 'mad',  coordinates: [ -3.7,  40.4] },
  { id: 'cai',  coordinates: [ 31.2,  30.0] },
  { id: 'dxb',  coordinates: [ 55.3,  25.2] },
  { id: 'mum',  coordinates: [ 72.8,  19.0] },
  { id: 'del',  coordinates: [ 77.2,  28.6] },
  { id: 'sin',  coordinates: [103.8,   1.3] },
  { id: 'sha',  coordinates: [121.5,  31.2] },
  { id: 'tok',  coordinates: [139.7,  35.7] },
  { id: 'syd',  coordinates: [151.2, -33.9] },
  { id: 'sao',  coordinates: [-46.6, -23.5] },
  { id: 'lax',  coordinates: [-118.2, 34.0] },
  { id: 'chi',  coordinates: [-87.6,  41.8] },
  { id: 'mex',  coordinates: [-99.1,  19.4] },
  { id: 'bog',  coordinates: [-74.1,   4.7] },
  { id: 'jnb',  coordinates: [ 28.0, -26.2] },
  { id: 'nbo',  coordinates: [ 36.8,  -1.3] },
  { id: 'mos',  coordinates: [ 37.6,  55.7] },
  { id: 'ist',  coordinates: [ 29.0,  41.0] },
  { id: 'bkk',  coordinates: [100.5,  13.7] },
  { id: 'kua',  coordinates: [101.7,   3.1] },
  { id: 'hkg',  coordinates: [114.2,  22.3] },
  { id: 'per',  coordinates: [115.8, -31.9] },
];

// Connections forming a global mesh
const WORLD_CONNECTIONS = [
  // Americas
  { id: 'w1',  from: 'lax', to: 'chi' },
  { id: 'w2',  from: 'chi', to: 'nyc' },
  { id: 'w3',  from: 'nyc', to: 'mex' },
  { id: 'w4',  from: 'mex', to: 'bog' },
  { id: 'w5',  from: 'bog', to: 'sao' },
  // Trans-Atlantic
  { id: 'w6',  from: 'nyc', to: 'lon' },
  { id: 'w7',  from: 'sao', to: 'mad' },
  { id: 'w8',  from: 'lax', to: 'lon' },
  // Europe
  { id: 'w9',  from: 'lon', to: 'par' },
  { id: 'w10', from: 'par', to: 'ber' },
  { id: 'w11', from: 'ber', to: 'mos' },
  { id: 'w12', from: 'mos', to: 'ist' },
  { id: 'w13', from: 'mad', to: 'par' },
  // Africa & Middle East
  { id: 'w14', from: 'mad', to: 'cai' },
  { id: 'w15', from: 'cai', to: 'dxb' },
  { id: 'w16', from: 'cai', to: 'nbo' },
  { id: 'w17', from: 'nbo', to: 'jnb' },
  { id: 'w18', from: 'jnb', to: 'sao' },
  // Asia
  { id: 'w19', from: 'dxb', to: 'mum' },
  { id: 'w20', from: 'mum', to: 'del' },
  { id: 'w21', from: 'del', to: 'sin' },
  { id: 'w22', from: 'sin', to: 'sha' },
  { id: 'w23', from: 'sha', to: 'tok' },
  { id: 'w24', from: 'sha', to: 'hkg' },
  { id: 'w25', from: 'hkg', to: 'bkk' },
  { id: 'w26', from: 'bkk', to: 'kua' },
  { id: 'w27', from: 'kua', to: 'sin' },
  { id: 'w28', from: 'ist', to: 'dxb' },
  { id: 'w29', from: 'mos', to: 'del' },
  // Pacific
  { id: 'w30', from: 'tok', to: 'syd' },
  { id: 'w31', from: 'syd', to: 'per' },
  { id: 'w32', from: 'lax', to: 'tok' },
];

function WorldMap() {
  const [hoveredCountry, setHoveredCountry] = useState(null);

  return (
    <div style={{ width: "100vw", height: "100%" }} className="world-map-container">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={PROJECTION_CONFIG}
        width={1440}
        height={810}
        style={{ width: "100%", height: "100%", outline: "none", overflow: "visible" }}
        preserveAspectRatio="xMidYMid slice"
      >
        <ZoomableGroup zoom={1} minZoom={1} maxZoom={1}>
          {/* Country borders */}
          <Geographies geography={worldMesh}>
            {({ geographies }) => (
              <g className="living-network__world-mesh">
                {geographies.map((geo) => {
                  const isHovered = hoveredCountry === geo.properties.id || (geo.id && hoveredCountry === geo.id) || (geo.properties?.name && hoveredCountry === geo.properties.name);
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() => setHoveredCountry(geo.properties.id || geo.id || geo.properties?.name)}
                      onMouseLeave={() => setHoveredCountry(null)}
                      style={{
                        default: {
                          fill: isHovered ? "#0d1526" : "#030712",
                          stroke: isHovered ? "rgba(56, 189, 248, 0.85)" : "rgba(56, 189, 248, 0.55)",
                          strokeWidth: isHovered ? 0.8 : 0.6,
                          strokeDasharray: "2 4",
                          outline: "none",
                        },
                        hover: {
                          fill: "#0d1526",
                          stroke: "rgba(56, 189, 248, 0.85)",
                          strokeWidth: 0.8,
                          strokeDasharray: "2 4",
                          outline: "none",
                        },
                        pressed: {
                          fill: "#222",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })}
              </g>
            )}
          </Geographies>

          {/* Mesh connection lines between world cities */}
          {WORLD_CONNECTIONS.map(({ id, from, to }) => {
            const fromCity = WORLD_CITIES.find(c => c.id === from);
            const toCity   = WORLD_CITIES.find(c => c.id === to);
            if (!fromCity || !toCity) return null;
            return (
              <Line
                key={id}
                from={fromCity.coordinates}
                to={toCity.coordinates}
                stroke="rgba(56, 189, 248, 0.35)"
                strokeWidth={0.8}
                style={{
                  default: { outline: "none" },
                  hover:   { outline: "none" },
                  pressed: { outline: "none" },
                }}
              />
            );
          })}

          {/* City dots — no labels, no icons */}
          {WORLD_CITIES.map(({ id, coordinates }) => (
            <Marker key={id} coordinates={coordinates}>
              <circle
                r={2.5}
                fill="rgba(56, 189, 248, 0.15)"
                stroke="#38bdf8"
                strokeWidth={0.8}
                style={{ filter: "drop-shadow(0 0 3px rgba(56,189,248,0.6))" }}
              />
              <circle r={1} fill="#38bdf8" />
            </Marker>
          ))}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}

export default WorldMap;
