import { useState, useEffect, useCallback } from 'react';
import { Plus, MapPin, Home, Briefcase, Edit, Trash2, Check, Crosshair, Map as MapIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getAddresses, addAddress, deleteAddress, updateAddress } from '@/lib/services/userService';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const libraries: ("places")[] = ["places"];

const mapContainerStyle = {
  width: '100%',
  height: '300px'
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629
};

const AddressesPage = () => {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    type: 'home',
    name: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false
  });

  // Map state
  const [showMap, setShowMap] = useState(false);
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [markerPosition, setMarkerPosition] = useState<{ lat: number, lng: number } | null>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries
  });

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await getAddresses();
      setAddresses(response.data?.addresses || []);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAddAddress = async () => {
    try {
      await addAddress(formData);
      toast.success('Address added successfully');
      setIsDialogOpen(false);
      fetchAddresses();
    } catch (error) {
      toast.error('Failed to add address');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteAddress(id);
      toast.success('Address deleted');
      fetchAddresses();
    } catch (error) {
      toast.error('Failed to delete address');
    }
  };

  const handleSetDefault = async (addr: any) => {
    try {
      await updateAddress(addr._id, { ...addr, isDefault: true });
      toast.success('Default address updated');
      fetchAddresses();
    } catch (error) {
      toast.error('Failed to update default address');
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    if (!isLoaded || !window.google) return;
    const geocoder = new window.google.maps.Geocoder();

    try {
      const response = await geocoder.geocode({ location: { lat, lng } });
      if (response.results[0]) {
        const addressComponents = response.results[0].address_components;
        let city = '';
        let state = '';
        let pincode = '';
        let street = '';
        let sublocality = '';

        for (const component of addressComponents) {
          const types = component.types;
          if (types.includes('locality')) {
            city = component.long_name;
          } else if (types.includes('administrative_area_level_1')) {
            state = component.long_name;
          } else if (types.includes('postal_code')) {
            pincode = component.long_name;
          } else if (types.includes('street_number') || types.includes('route')) {
            street += component.long_name + ' ';
          } else if (types.includes('sublocality')) {
            sublocality = component.long_name;
          }
        }

        const fullStreet = street.trim() || sublocality || response.results[0].formatted_address.split(',')[0];

        setFormData(prev => ({
          ...prev,
          city,
          state,
          pincode,
          addressLine1: fullStreet
        }));
        toast.success('Address details updated from map');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      toast.error('Failed to fetch address details. Check API Key.');
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      toast.info('Fetching your location...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const pos = { lat: latitude, lng: longitude };
          setMapCenter(pos);
          setMarkerPosition(pos);
          setShowMap(true);
          reverseGeocode(latitude, longitude);
        },
        (error) => {
          toast.error('Error getting location: ' + error.message);
        }
      );
    } else {
      toast.error('Geolocation is not supported by this browser.');
    }
  };

  const onMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setMarkerPosition({ lat, lng });
      reverseGeocode(lat, lng);
    }
  }, [isLoaded]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">My Addresses</h2>
          <p className="text-muted-foreground">Manage your delivery addresses</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setFormData({
                type: 'home',
                name: '',
                phone: '',
                addressLine1: '',
                city: '',
                state: '',
                pincode: '',
                isDefault: false
              });
              setShowMap(false);
              setMarkerPosition(null);
            }}><Plus className="w-4 h-4 mr-2" />Add Address</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add New Address</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              {/* Location Buttons */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={handleGetCurrentLocation}
                >
                  <Crosshair className="w-4 h-4 mr-2" />
                  Use Current Location
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowMap(!showMap)}
                >
                  <MapIcon className="w-4 h-4 mr-2" />
                  {showMap ? 'Hide Map' : 'Pick on Map'}
                </Button>
              </div>

              {/* Map Container */}
              {showMap && isLoaded && (
                <div className="border rounded-md overflow-hidden">
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={mapCenter}
                    zoom={15}
                    onClick={onMapClick}
                  >
                    {markerPosition && <Marker position={markerPosition} />}
                  </GoogleMap>
                  <p className="text-xs text-muted-foreground p-2 bg-muted/50">
                    Click on the map to pin your exact location.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label>Address Type</Label>
                <RadioGroup
                  value={formData.type}
                  onValueChange={(v) => setFormData({ ...formData, type: v })}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="home" id="home" />
                    <Label htmlFor="home">Home</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="work" id="work" />
                    <Label htmlFor="work">Work</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="other" id="other" />
                    <Label htmlFor="other">Other</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="space-y-2">
                <Label>Address Line 1</Label>
                <Input
                  value={formData.addressLine1}
                  onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                  placeholder="Street address, P.O. box"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="City"
                  />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="State"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>PIN Code</Label>
                <Input
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  placeholder="PIN code"
                />
              </div>
              <Button className="w-full" onClick={handleAddAddress}>Save Address</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          [1, 2].map(i => <Skeleton key={i} className="h-48 w-full" />)
        ) : addresses.length === 0 ? (
          <div className="md:col-span-2 text-center py-12 bg-muted/20 rounded-xl border-2 border-dashed">
            <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No addresses saved yet</p>
          </div>
        ) : (
          addresses.map((addr) => (
            <Card key={addr._id} className={addr.isDefault ? 'border-primary' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {addr.type === 'home' ? <Home className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
                    <span className="font-medium capitalize">{addr.type}</span>
                    {addr.isDefault && <Badge variant="secondary">Default</Badge>}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteAddress(addr._id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="font-medium">{addr.name}</p>
                  <p className="text-muted-foreground">{addr.phone}</p>
                  <p className="text-muted-foreground mt-1">
                    {addr.addressLine1}, {addr.city}, {addr.state} {addr.pincode}
                  </p>
                </div>
                {!addr.isDefault && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => handleSetDefault(addr)}
                  >
                    <Check className="w-4 h-4 mr-1" />Set as Default
                  </Button>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AddressesPage;
