import React from "react";
import Mapbox from "@rnmapbox/maps";

interface MapLayersProps {
  showHazards: boolean;
  showEvents: boolean;
  showDocks: boolean;
  showFishingSpots: boolean;
  showTraffic: boolean;
}

const MapLayers: React.FC<MapLayersProps> = ({
  showHazards,
  showEvents,
  showDocks,
  showFishingSpots,
  showTraffic,
}) => {
  return (
    <>
      {/* Weather layer */}
      <Mapbox.RasterSource
        id="weather-radar"
        url="https://api.weather.com/v3/wx/obs/radar/{z}/{x}/{y}?apiKey=YOUR_WEATHER_API_KEY"
        tileSize={256}
      >
        <Mapbox.RasterLayer
          id="weather-radar-layer"
          sourceID="weather-radar"
          style={{ rasterOpacity: 0.6 }}
        />
      </Mapbox.RasterSource>

      {/* Water depth layer */}
      <Mapbox.VectorSource id="water-depth" url="mapbox://mapbox.water-depth">
        <Mapbox.FillLayer
          id="water-depth-fill"
          sourceID="water-depth"
          style={{
            fillColor: [
              "interpolate",
              ["linear"],
              ["get", "depth"],
              0,
              "#1976D2", // Deep blue for deep water
              10,
              "#42A5F5", // Medium blue
              20,
              "#90CAF9", // Light blue
              50,
              "#E3F2FD", // Very light blue
            ],
            fillOpacity: 0.7,
          }}
        />
      </Mapbox.VectorSource>

      {/* Nautical charts layer */}
      <Mapbox.RasterSource
        id="nautical-charts"
        url="https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png"
        tileSize={256}
      >
        <Mapbox.RasterLayer
          id="nautical-charts-layer"
          sourceID="nautical-charts"
          style={{ rasterOpacity: 0.8 }}
        />
      </Mapbox.RasterSource>

      {/* Hazards layer */}
      {showHazards && (
        <Mapbox.ShapeSource
          id="hazards"
          shape={{
            type: "FeatureCollection",
            features: [], // This will be populated with actual hazard data
          }}
        >
          <Mapbox.CircleLayer
            id="hazards-circle"
            sourceID="hazards"
            style={{
              circleRadius: [
                "interpolate",
                ["linear"],
                ["zoom"],
                10,
                4,
                15,
                8,
                20,
                16,
              ],
              circleColor: [
                "case",
                ["==", ["get", "type"], "debris"],
                "#FF5722",
                ["==", ["get", "type"], "shallow"],
                "#FF9800",
                ["==", ["get", "type"], "storm"],
                "#9C27B0",
                "#F44336",
              ],
              circleOpacity: 0.8,
              circleStrokeWidth: 2,
              circleStrokeColor: "#FFFFFF",
            }}
          />
        </Mapbox.ShapeSource>
      )}

      {/* Events layer */}
      {showEvents && (
        <Mapbox.ShapeSource
          id="events"
          shape={{
            type: "FeatureCollection",
            features: [], // This will be populated with actual event data
          }}
        >
          <Mapbox.SymbolLayer
            id="events-symbol"
            sourceID="events"
            style={{
              iconImage: [
                "case",
                ["==", ["get", "type"], "regatta"],
                "regatta-icon",
                ["==", ["get", "type"], "fishing"],
                "fishing-icon",
                ["==", ["get", "type"], "party"],
                "party-icon",
                "event-icon",
              ],
              iconSize: 0.8,
              iconAllowOverlap: true,
            }}
          />
        </Mapbox.ShapeSource>
      )}

      {/* Docks layer */}
      {showDocks && (
        <Mapbox.ShapeSource
          id="docks"
          shape={{
            type: "FeatureCollection",
            features: [], // This will be populated with actual dock data
          }}
        >
          <Mapbox.SymbolLayer
            id="docks-symbol"
            sourceID="docks"
            style={{
              iconImage: [
                "case",
                ["==", ["get", "type"], "marina"],
                "marina-icon",
                ["==", ["get", "type"], "public_dock"],
                "dock-icon",
                ["==", ["get", "type"], "anchor_point"],
                "anchor-icon",
                "dock-icon",
              ],
              iconSize: 0.7,
              iconAllowOverlap: true,
            }}
          />
        </Mapbox.ShapeSource>
      )}

      {/* Fishing spots layer */}
      {showFishingSpots && (
        <Mapbox.ShapeSource
          id="fishing-spots"
          shape={{
            type: "FeatureCollection",
            features: [], // This will be populated with actual fishing spot data
          }}
        >
          <Mapbox.CircleLayer
            id="fishing-spots-circle"
            sourceID="fishing-spots"
            style={{
              circleRadius: [
                "interpolate",
                ["linear"],
                ["zoom"],
                10,
                6,
                15,
                12,
                20,
                24,
              ],
              circleColor: "#795548",
              circleOpacity: 0.6,
              circleStrokeWidth: 2,
              circleStrokeColor: "#FFFFFF",
            }}
          />
          <Mapbox.SymbolLayer
            id="fishing-spots-symbol"
            sourceID="fishing-spots"
            style={{
              iconImage: "fishing-icon",
              iconSize: 0.6,
              iconAllowOverlap: true,
            }}
          />
        </Mapbox.ShapeSource>
      )}

      {/* Traffic layer */}
      {showTraffic && (
        <Mapbox.ShapeSource
          id="boat-traffic"
          shape={{
            type: "FeatureCollection",
            features: [], // This will be populated with actual boat traffic data
          }}
        >
          <Mapbox.CircleLayer
            id="boat-traffic-circle"
            sourceID="boat-traffic"
            style={{
              circleRadius: [
                "interpolate",
                ["linear"],
                ["zoom"],
                10,
                3,
                15,
                6,
                20,
                12,
              ],
              circleColor: [
                "case",
                ["==", ["get", "status"], "moving"],
                "#4CAF50",
                ["==", ["get", "status"], "docked"],
                "#FF9800",
                "#2196F3",
              ],
              circleOpacity: 0.7,
              circleStrokeWidth: 1,
              circleStrokeColor: "#FFFFFF",
            }}
          />
        </Mapbox.ShapeSource>
      )}
    </>
  );
};

export default MapLayers;
