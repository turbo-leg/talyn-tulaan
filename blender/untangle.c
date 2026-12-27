/* The inner loop of untangle.py: how far n points are from a volume that its bones carry. gcc -O3 -march=native -ffast-math -shared -fPIC */
void dist(int n, const double *x, int nb, const double *D, const double *P, const double *R, const double *lo, const int *dim, double vox, const float *g, double *out) {
  int ch = nb + 1;
  for (int i = 0; i < n; i++) {
    double S = 1e-5, w0 = 1e-4;
    for (int b = 0; b < nb; b++) {
      const double *d = D + 9 * b; double v[3], q[3]; int c[3], ok = 1;
      for (int k = 0; k < 3; k++) v[k] = x[3 * i + k] - P[3 * b + k];
      for (int k = 0; k < 3; k++) { q[k] = (v[0] * d[k] + v[1] * d[3 + k] + v[2] * d[6 + k] + R[3 * b + k] - lo[k]) / vox; if (!(q[k] >= 0 && q[k] < dim[k] - 1.001)) ok = 0; }
      if (!ok) continue;
      float s = 0, w = 0;
      for (int k = 0; k < 3; k++) { c[k] = (int)q[k]; q[k] -= c[k]; }
      for (int m = 0; m < 8; m++) {
        int a = m >> 2, e = (m >> 1) & 1, f = m & 1; const float *G = g + (((long)(c[0] + a) * dim[1] + c[1] + e) * dim[2] + c[2] + f) * ch;
        float t = (a ? q[0] : 1 - q[0]) * (e ? q[1] : 1 - q[1]) * (f ? q[2] : 1 - q[2]); s += t * G[0]; w += t * G[b + 1];
      }
      S += w * s; w0 += w;
    }
    out[i] = S / w0;
  }
}
