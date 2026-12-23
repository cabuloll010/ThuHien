import {
  FALLBACK_VIETNAM_PROVINCES,
  ProvinceOption,
  StructuredAddressSelection,
} from '../models/vietnamAddress';

let cachedProvinces: ProvinceOption[] | null = null;

interface OpenApiWard {
  code: number;
  name: string;
}

interface OpenApiDistrict {
  code: number;
  name: string;
  wards?: OpenApiWard[];
}

interface OpenApiProvince {
  code: number;
  name: string;
  districts?: OpenApiDistrict[];
}

export async function loadVietnamAddressTree(): Promise<{
  provinces: ProvinceOption[];
  isFallback: boolean;
}> {
  if (cachedProvinces && cachedProvinces.length > 0) {
    return { provinces: cachedProvinces, isFallback: false };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch('https://provinces.open-api.vn/api/?depth=3', {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const raw = (await response.json()) as OpenApiProvince[];
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new Error('Empty province data');
    }

    const normalized: ProvinceOption[] = raw
      .filter((p) => p && typeof p.name === 'string' && Array.isArray(p.districts))
      .map((p) => ({
        code: p.code,
        name: p.name,
        districts: (p.districts ?? []).map((d) => ({
          code: d.code,
          name: d.name,
          wards: (d.wards ?? []).map((w) => ({
            code: w.code,
            name: w.name,
          })),
        })),
      }));

    if (normalized.length === 0) {
      throw new Error('Invalid normalized province data');
    }

    cachedProvinces = normalized;
    return { provinces: normalized, isFallback: false };
  } catch {
    return { provinces: FALLBACK_VIETNAM_PROVINCES, isFallback: true };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function buildFormattedVietnamAddress(
  provinces: ProvinceOption[],
  selection: StructuredAddressSelection
): string {
  const province = provinces.find((p) => String(p.code) === selection.provinceCode);
  const district = province?.districts.find((d) => String(d.code) === selection.districtCode);
  const ward = district?.wards.find((w) => String(w.code) === selection.wardCode);
  const street = selection.streetAddress.trim();

  if (!street || !ward || !district || !province) {
    return '';
  }

  return `${street}, ${ward.name}, ${district.name}, ${province.name}`;
}
