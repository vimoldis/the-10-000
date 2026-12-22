// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface GetEditionPhotosOutput {
  photos: {
    editionId: string;
    kind: "main" | "heel-tab" | "symbol" | "lace-tag" | "__unknown__";
    url: string;
    updatedAt: string;
  }[];
}
export function getEditionPhotos(): Promise<GetEditionPhotosOutput> {
  return api.get<GetEditionPhotosOutput>(`/api/public/editions`).then((data) => _knownEnums(data, {"props":{"photos":{"items":{"props":{"kind":{"enum":["main","heel-tab","symbol","lace-tag"]}}}}}}) as GetEditionPhotosOutput);
}

export interface GetMeOutput {
  email: string | null;
  canRegenerate: boolean;
  myPair: string | null;
  photos: {
    editionId: string;
    kind: "main" | "heel-tab" | "symbol" | "lace-tag" | "__unknown__";
    url: string;
    updatedAt: string;
  }[];
}
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`).then((data) => _knownEnums(data, {"props":{"photos":{"items":{"props":{"kind":{"enum":["main","heel-tab","symbol","lace-tag"]}}}}}}) as GetMeOutput);
}

export interface RegeneratePhotoInput {
  editionId: string;
  kind: "main" | "heel-tab" | "symbol" | "lace-tag";
}
export interface RegeneratePhotoOutput {
  editionId: string;
  kind: "main" | "heel-tab" | "symbol" | "lace-tag" | "__unknown__";
  url: string;
  updatedAt: string;
}
export function regeneratePhoto(input: RegeneratePhotoInput): Promise<RegeneratePhotoOutput> {
  return api.post<RegeneratePhotoOutput>(`/api/public/photos/regenerate`, input).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["main","heel-tab","symbol","lace-tag"]}}}) as RegeneratePhotoOutput);
}

export interface SetMyPairInput {
  pairId: string | null;
}
export interface SetMyPairOutput {
  myPair: string | null;
}
export function setMyPair(input: SetMyPairInput): Promise<SetMyPairOutput> {
  return api.put<SetMyPairOutput>(`/api/public/my-pair`, input);
}
