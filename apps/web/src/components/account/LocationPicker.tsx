'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface LocationPoint {
  latitude: number;
  longitude: number;
  address?: string;
}

interface LocationPickerProps {
  location?: LocationPoint;
  onLocationChange: (location: LocationPoint) => void;
  address?: string;
}

declare global {
  interface Window {
    L?: any;
  }
}

export function LocationPicker({ location, onLocationChange, address }: LocationPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const marker = useRef<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [coordsText, setCoordsText] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<string | undefined>(address);
  const [markerLatLng, setMarkerLatLng] = useState<{ lat: number; lng: number }>(() => ({
    lat: location?.latitude || 12.9716,
    lng: location?.longitude || 77.5946,
  }));

  useEffect(() => {
    if (location) {
      setMarkerLatLng({
        lat: location.latitude || 12.9716,
        lng: location.longitude || 77.5946,
      });
      setCoordsText(
        `${(location.latitude || 12.9716).toFixed(6)}, ${(location.longitude || 77.5946).toFixed(6)}`
      );
      setSelectedAddress(location.address);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.latitude, location?.longitude, location?.address]);

  const reverseGeocode = useCallback(
    (lat: number, lng: number) => {
      fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      )
        .then((res) => res.json())
        .then((data) => {
          if (data && data.display_name) {
            setSelectedAddress(data.display_name);
            onLocationChange({
              latitude: lat,
              longitude: lng,
              address: data.display_name,
            });
          } else {
            setSelectedAddress(undefined);
            onLocationChange({
              latitude: lat,
              longitude: lng,
              address: undefined,
            });
          }
        })
        .catch(() => setSelectedAddress(undefined));
    },
    [onLocationChange]
  );

  useEffect(() => {
    setCoordsText(
      `${markerLatLng.lat.toFixed(6)}, ${markerLatLng.lng.toFixed(6)}`
    );
  }, [markerLatLng.lat, markerLatLng.lng]);

  // Only update marker for drag/click, DO NOT PAN OR ZOOM
  const updateMarker = useCallback(
    (
      lat: number,
      lng: number,
      opts?: { updateAddress?: boolean }
    ) => {
      setMarkerLatLng({ lat, lng });
      setCoordsText(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      if (marker.current) marker.current.setLatLng([lat, lng]);
      if (opts?.updateAddress) reverseGeocode(lat, lng);
    },
    [reverseGeocode]
  );

  const handleMapClick = (e: any) => {
    const { lat, lng } = e.latlng;
    updateMarker(lat, lng, { updateAddress: true });
  };
  const handleMarkerDragEnd = (e: any) => {
    const { lat, lng } = e.target.getLatLng();
    updateMarker(lat, lng, { updateAddress: true });
  };

  const handleSaveLocation = () => {
    if (!coordsText) return;
    const [latStr, lngStr] = coordsText.split(',').map((s) => s.trim());
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    if (isNaN(lat) || isNaN(lng)) {
      alert('Invalid coordinates');
      return;
    }
    updateMarker(lat, lng, { updateAddress: true });
    setShowMap(false);
  };

  const handleCenterToAddress = () => {
    if (!address || !map.current) return;
    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.length > 0) {
          const { lat, lon } = data[0];
          map.current.setView([parseFloat(lat), parseFloat(lon)], 17);
          updateMarker(parseFloat(lat), parseFloat(lon), {
            updateAddress: true,
          });
        } else {
          alert('Address not found');
        }
      })
      .catch((err) => console.error('Geocoding error:', err));
  };

  const handleReset = () => {
    const defaultLat = location?.latitude || 12.9716;
    const defaultLng = location?.longitude || 77.5946;
    map.current && map.current.setView([defaultLat, defaultLng], 16);
    updateMarker(defaultLat, defaultLng, { updateAddress: true });
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        map.current && map.current.setView([latitude, longitude], 18);
        updateMarker(latitude, longitude, { updateAddress: true });
      },
      () => {
        alert('Unable to retrieve your location.');
      }
    );
  };

  const handleCoordsInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCoordsText(e.target.value);
    const [latStr, lngStr] = e.target.value.split(',').map((s) => s.trim());
    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);
    if (!isNaN(lat) && !isNaN(lng)) {
      updateMarker(lat, lng, { updateAddress: true });
    }
  };

  const initMap = useCallback(() => {
    if (!mapContainer.current) return;

    try {
      map.current = window.L.map(mapContainer.current).setView(
        [markerLatLng.lat, markerLatLng.lng],
        16 // starting zoom
      );
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current);
      marker.current = window.L.marker(
        [markerLatLng.lat, markerLatLng.lng],
        { draggable: true }
      ).addTo(map.current);

      map.current.on('click', handleMapClick);
      marker.current.on('dragend', handleMarkerDragEnd);

      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing map:', error);
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerLatLng.lat, markerLatLng.lng]);

  useEffect(() => {
    if (!showMap) return;

    if (!window.L) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href =
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src =
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      script.onload = () => {
        initMap();
      };
      document.body.appendChild(script);
    } else {
      initMap();
    }
    return () => {
      if (map.current) {
        map.current.off();
        map.current.remove();
        map.current = null;
      }
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showMap, initMap]);

  if (!showMap) {
    return (
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          House Location (Map Picker)
        </label>
        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
          {location ? (
            <div>
              <p className="text-sm text-gray-600">
                Latitude: {location.latitude.toFixed(6)}
              </p>
              <p className="text-sm text-gray-600">
                Longitude: {location.longitude.toFixed(6)}
              </p>
              {location.address && (
                <div className="mt-2 p-2 bg-gray-100 rounded text-xs">
                  <strong>Address:</strong> {location.address}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No location set</p>
          )}
        </div>
        <button
          onClick={() => setShowMap(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          {location ? 'Update Location' : 'Set Location'}
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Select House Location on Map
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Click on the map to set your house location or drag the marker
          </p>
        </div>

        <div className="p-6 space-y-4">
          {/* Coordinates Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Coordinates (Latitude, Longitude)
            </label>
            <input
              type="text"
              value={coordsText}
              onChange={handleCoordsInput}
              placeholder="12.9716, 77.5946"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Address Display */}
          {selectedAddress && (
            <div className="text-xs bg-gray-50 p-2 rounded text-gray-700 border">
              <strong>Address:</strong> {selectedAddress}
            </div>
          )}

          {/* Map Container */}
          <div className="relative">
            {isLoading && (
              <div className="absolute inset-0 bg-gray-200 flex items-center justify-center rounded-lg z-10">
                <span className="text-gray-600">Loading map...</span>
              </div>
            )}
            <div
              ref={mapContainer}
              className="w-full rounded-lg border border-gray-300"
              style={{ height: '400px' }}
            />
          </div>

          {/* Map Controls */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={handleCurrentLocation}
              className="px-3 py-2 bg-blue-200 text-blue-800 rounded hover:bg-blue-300 transition-colors text-sm"
            >
              Use Current Location
            </button>
            {address && (
              <button
                onClick={handleCenterToAddress}
                className="px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors text-sm"
              >
                Center to Address
              </button>
            )}
            <button
              onClick={handleReset}
              className="px-3 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors text-sm"
            >
              Reset
            </button>
          </div>

          {/* Info Text */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>• Click anywhere on the map to place the marker or drag it around</p>
            <p>• Edit coordinates directly in the input field and click Save</p>
            <p>• Use "Center to Address" to find your location from address</p>
            <p>• "Use Current Location" finds your device's location</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleSaveLocation}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex-1"
          >
            Save Location
          </button>
          <button
            onClick={() => setShowMap(false)}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors flex-1"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}