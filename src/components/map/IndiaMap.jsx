import { forwardRef, useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Line
} from "react-simple-maps";

// Import the mesh data shipped alongside this component.
import indiaMesh from "./india-states.topo.json";

// Map projection tuned to frame India nicely inside the SVG viewBox.
const PROJECTION_CONFIG = {
  scale: 1100,
  center: [82.8, 22.5], // roughly the geographic center of India
};

const IndiaMap = forwardRef(({
  hotspots = [],
  connections = [],
  onStateClick,
  onPointClick,
}, ref) => {
  const [hoveredState, setHoveredState] = useState(null);
  const [hoveredHotspot, setHoveredHotspot] = useState(null);

  return (
    <div ref={ref} style={{ width: "100vw", height: "100%" }} className="india-map-container">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={PROJECTION_CONFIG}
        width={720}
        height={780}
        style={{ width: "100%", height: "100%", outline: "none", overflow: "visible" }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* --- State / UT boundaries --- */}
        <Geographies geography={indiaMesh}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const isHovered = hoveredState === geo.properties.id || (geo.id && hoveredState === geo.id) || (geo.properties?.name && hoveredState === geo.properties.name);
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  onMouseEnter={() => setHoveredState(geo.properties.id || geo.id || geo.properties?.name)}
                  onMouseLeave={() => setHoveredState(null)}
                  onClick={() => onStateClick?.(geo.properties)}
                  style={{
                    default: {
                      fill: isHovered ? "#0d1526" : "#030712",
                      stroke: isHovered ? "rgba(56, 189, 248, 0.85)" : "rgba(56, 189, 248, 0.6)", // brighter blue glowing boundary
                      strokeWidth: isHovered ? 1.5 : 1,
                      strokeDasharray: "2 4", // dots mesh network effect
                      outline: "none",
                    },
                    hover: {
                      fill: "#0d1526",
                      stroke: "rgba(56, 189, 248, 0.85)",
                      strokeWidth: 1.5,
                      strokeDasharray: "2 3",
                      outline: "none",
                    },
                    pressed: {
                      fill: "#222",
                      outline: "none",
                    },
                  }}
                />
              );
            })
          }
        </Geographies>

        {/* --- Connections Mesh --- */}
        {connections.map((c) => {
          const from = hotspots.find(h => h.id === c.from)
          const to = hotspots.find(h => h.id === c.to)
          if (!from || !to) return null
          return (
            <Line
              key={c.id}
              from={from.coordinates}
              to={to.coordinates}
              stroke="#38bdf8"
              strokeWidth={1.5}
              className="living-network__mesh-line"
              style={{
                default: { outline: "none" },
                hover: { outline: "none" },
                pressed: { outline: "none" },
              }}
            />
          )
        })}

        {/* --- Hotspots --- */}
        {hotspots.map((hotspot) => {
          const isHovered = hoveredHotspot === hotspot.id;
          return (
          <Marker
            key={hotspot.id}
            coordinates={hotspot.coordinates}
            onClick={() => onPointClick?.(hotspot)}
            onMouseEnter={() => setHoveredHotspot(hotspot.id)}
            onMouseLeave={() => setHoveredHotspot(null)}
            className="living-network__hotspot"
          >
            <g className="living-network__hotspot-group">
              {hotspot.type === 'icon' ? (
                <>
                  <g transform="scale(0.5)">
                    {/* Hexagon icon background */}
                    <path 
                      d="M 0 -22 L 19 -11 L 19 11 L 0 22 L -19 11 L -19 -11 Z" 
                      fill="rgba(2, 6, 23, 0.8)" 
                      stroke="#38bdf8" 
                      strokeWidth={2} 
                      className="living-network__hotspot-hex" 
                    />
                    <path 
                      d="M 0 -28 L 24 -14 L 24 14 L 0 28 L -24 14 L -24 -14 Z" 
                      fill="none" 
                      stroke="rgba(56, 189, 248, 0.3)" 
                      strokeWidth={1.5} 
                      className="living-network__hotspot-hex-outer" 
                    />
                    
                    <g transform="translate(-10, -10)">
                      {hotspot.Icon && <hotspot.Icon color="#38bdf8" size={20} strokeWidth={2} />}
                    </g>
                  </g>

                  {/* Central text below icon */}
                  <text
                    textAnchor="middle"
                    y={26}
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontSize: 9,
                      fill: "#e2e8f0",
                      pointerEvents: "none",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      opacity: isHovered ? 1 : 0.7,
                      transition: 'opacity 0.3s ease'
                    }}
                    className="living-network__hotspot-label"
                  >
                    {hotspot.label}
                  </text>

                  {/* Big Annotation Lines & Text (Default) */}
                  {hotspot.annotation && (
                    <g 
                      style={{ 
                        pointerEvents: 'none',
                        opacity: isHovered ? 1 : 0.65,
                        transition: 'opacity 0.3s ease'
                      }}
                    >
                      <path 
                        d={hotspot.annotation.path} 
                        fill="none" 
                        stroke="#38bdf8" 
                        strokeWidth={1} 
                        strokeDasharray="4 4" 
                      />
                      <text
                        x={hotspot.annotation.textX}
                        y={hotspot.annotation.textY}
                        textAnchor={hotspot.annotation.align}
                        style={{
                          fontFamily: "var(--font-sans)",
                          fontSize: 10,
                          fill: "#38bdf8",
                          fontWeight: 600,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase"
                        }}
                      >
                        {hotspot.details}
                      </text>
                      <text
                        x={hotspot.annotation.textX}
                        y={hotspot.annotation.textY + 14}
                        textAnchor={hotspot.annotation.align}
                        style={{
                          fontFamily: "var(--font-sans)",
                          fontSize: 8,
                          fill: "rgba(226, 232, 240, 0.8)",
                          fontWeight: 400,
                        }}
                      >
                        {hotspot.subtext}
                      </text>
                    </g>
                  )}


                </>
              ) : (
                <>
                  {/* Small glowing dot for internal cities */}
                  <circle r={8} fill="rgba(56, 189, 248, 0.15)" className="living-network__hotspot-shield" />
                  <circle r={3} fill="#38bdf8" className="living-network__hotspot-core" />
                </>
              )}
            </g>
          </Marker>
        )})}
      </ComposableMap>
    </div>
  );
});

export default IndiaMap;
