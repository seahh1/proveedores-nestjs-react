import { http } from './http';
import type { Proveedor, ProveedorFormValues } from '../types/proveedor';

export function getProveedores() {
  return http.get<Proveedor[]>('/proveedores').then((res) => res.data);
}

export function getProveedor(id: string) {
  return http.get<Proveedor>(`/proveedores/${id}`).then((res) => res.data);
}

export function createProveedor(data: ProveedorFormValues) {
  return http.post<Proveedor>('/proveedores', data).then((res) => res.data);
}

export function updateProveedor(id: string, data: Partial<ProveedorFormValues>) {
  return http.patch<Proveedor>(`/proveedores/${id}`, data).then((res) => res.data);
}

export function deleteProveedor(id: string) {
  return http.delete<void>(`/proveedores/${id}`).then((res) => res.data);
}
