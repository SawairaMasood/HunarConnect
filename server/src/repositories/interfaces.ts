export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: string;
}

export interface IAuthAdapter {
  readonly providerName: 'local' | 'firebase';
  signToken(payload: AuthTokenPayload): string;
  verifyToken(token: string): AuthTokenPayload;
}

export interface WorkerSearchParams {
  q?: string;
  category?: string;
  province?: string;
  district?: string;
  workType?: string;
  availability?: string;
  experience?: string;
  verifiedOnly?: boolean;
  womenOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: 'recent' | 'experience' | 'views';
}

export interface OpportunityFilterParams {
  q?: string;
  type?: string;
  category?: string;
  province?: string;
  district?: string;
  workMode?: string;
  experienceLevel?: string;
  womenOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface TrainingFilterParams {
  q?: string;
  category?: string;
  province?: string;
  district?: string;
  format?: string;
  feeType?: string;
  womenFriendly?: boolean;
}
