export interface Property {
  id: string;
  tenant_id: string;
  address: string;
  sector: string;
  type: string;
  price: number;
  coordinates: { lat: number; lng: number };
  deleted_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}
