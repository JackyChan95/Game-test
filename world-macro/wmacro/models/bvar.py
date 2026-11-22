"""Minnesota-prior BVAR with optional exogenous regressors (BVAR-X).

Prior via dummy observations (Banbura, Giannone & Reichlin 2010), giving a
Normal-inverse-Wishart posterior with exact draws. Exogenous variables (the
"global" block in the spillover layer) enter with lags 0..q and a loose prior,
so the data decide how strongly an economy responds to US/China conditions.

Rows dated in EXCLUDE (2020Q1-Q4: China's collapse came in Q1, most others' in
Q2, rebounds in Q3-Q4) are dropped as dependent observations but kept as lags
(Schorfheide & Song 2021).

Exogenous coefficients get a shrinkage prior centred on zero with standard
deviation lam_x * sigma_i / sigma_x (i = equation, x = exogenous variable), so
spillovers must be supported by the data rather than fitted noise.
"""
import numpy as np
import pandas as pd
from scipy.stats import invwishart
from statsmodels.tsa.api import VAR

EXCLUDE = ("2020-01-01", "2020-10-01")


def covid_mask(index) -> np.ndarray:
    idx = pd.DatetimeIndex(index)
    return np.asarray((idx >= EXCLUDE[0]) & (idx <= EXCLUDE[1]))


def select_lags_bic(Y: pd.DataFrame, maxlags: int = 4) -> int:
    keep = pd.Series(~covid_mask(Y.index), index=Y.index)
    Yv = Y.where(keep, axis=0).interpolate().values
    maxlags = min(maxlags, max(1, len(Y) // (3 * Y.shape[1]) - 1))
    return max(1, int(VAR(Yv).select_order(maxlags=maxlags, trend="c").bic))


def _ar1_sigma(Y: np.ndarray) -> np.ndarray:
    s = []
    for i in range(Y.shape[1]):
        y, x = Y[1:, i], np.column_stack([np.ones(len(Y) - 1), Y[:-1, i]])
        e = y - x @ np.linalg.lstsq(x, y, rcond=None)[0]
        s.append(max(e.std(ddof=2), 1e-6))
    return np.array(s)


class BVAR:
    """y_t = c + sum_l A_l y_{t-l} + sum_{j=0..q} B_j x_{t-j} + e_t."""

    def __init__(self, p: int, lam: float = 0.2, delta=None, q: int = 1, eps: float = 1e-3,
                 lam_x: float = 0.5):
        self.p, self.lam, self.delta, self.q, self.eps, self.lam_x = p, lam, delta, q, eps, lam_x

    def _regressors(self, Y, X, t0):
        T = len(Y)
        parts = [Y[t0 - l:T - l] for l in range(1, self.p + 1)]
        if X is not None:
            parts += [X[t0 - j:T - j] for j in range(self.q + 1)]
        parts.append(np.ones((T - t0, 1)))
        return np.hstack(parts)

    def fit(self, Y: pd.DataFrame, X: pd.DataFrame | None = None, exclude_covid: bool = True):
        self.names = list(Y.columns)
        self.xnames = list(X.columns) if X is not None else []
        mask = covid_mask(Y.index) if exclude_covid else np.zeros(len(Y), bool)
        Yv = Y.values.astype(float)
        Xv = None if X is None else X.values.astype(float)
        n, p, lam = Yv.shape[1], self.p, self.lam
        kx = 0 if Xv is None else Xv.shape[1] * (self.q + 1)
        t0 = max(p, self.q if Xv is not None else 0)
        delta = np.zeros(n) if self.delta is None else np.asarray(self.delta, float)
        sig = _ar1_sigma(Yv)
        k = n * p + kx + 1
        # (1) Minnesota prior on own/cross lags, shrinking with lag length.
        Yd1 = np.vstack([np.diag(delta * sig) / lam, np.zeros(((p - 1) * n, n))])
        Xd1 = np.zeros((n * p, k))
        Xd1[:, :n * p] = np.kron(np.diag(np.arange(1, p + 1)), np.diag(sig)) / lam
        # (2) residual scale, (3) shrinkage on exogenous terms, loose prior on the intercept.
        Yd2, Xd2 = np.diag(sig), np.zeros((n, k))
        Yd3 = np.zeros((kx + 1, n))
        Xd3 = np.zeros((kx + 1, k))
        if kx:
            sx = np.tile(_ar1_sigma(Xv), self.q + 1) * np.repeat(np.arange(1, self.q + 2), Xv.shape[1])
            Xd3[:kx, n * p:n * p + kx] = np.diag(sx) / self.lam_x
        Xd3[kx, -1] = self.eps
        Yt = Yv[t0:]
        Xt = self._regressors(Yv, Xv, t0)
        keep = ~mask[t0:]
        Ys = np.vstack([Yt[keep], Yd1, Yd2, Yd3])
        Xs = np.vstack([Xt[keep], Xd1, Xd2, Xd3])
        self.XtXi = np.linalg.inv(Xs.T @ Xs)
        self.B = self.XtXi @ Xs.T @ Ys
        E = Ys - Xs @ self.B
        self.S = E.T @ E
        self.df = Xs.shape[0] - k
        self.Sigma = self.S / max(self.df - n - 1, 1)
        self.n, self.kx, self.Y, self.X = n, kx, Yv, Xv
        self.nobs = int(keep.sum())
        return self

    # --------------------------------------------------------------- pieces of B
    def lag_mats(self, B):
        n = self.n
        return [B[l * n:(l + 1) * n].T for l in range(self.p)]

    def exog_mats(self, B):
        if not self.kx:
            return []
        n, kx1 = self.n, self.kx // (self.q + 1)
        base = n * self.p
        return [B[base + j * kx1: base + (j + 1) * kx1].T for j in range(self.q + 1)]

    def draw(self, rng):
        Sigma = invwishart.rvs(df=self.df, scale=self.S, random_state=rng)
        Z = rng.standard_normal(self.B.shape)
        return self.B + np.linalg.cholesky(self.XtXi) @ Z @ np.linalg.cholesky(Sigma).T, Sigma

    def stable(self, B) -> bool:
        n, p = self.n, self.p
        A = np.zeros((n * p, n * p))
        A[:n] = np.hstack(self.lag_mats(B))
        if p > 1:
            A[n:, :-n] = np.eye(n * (p - 1))
        return np.max(np.abs(np.linalg.eigvals(A))) < 1.0

    # --------------------------------------------------------------- simulation
    def iterate(self, B, h, x_future=None, shocks=None, y_hist=None, x_hist=None, const=True):
        """Iterate the model h steps. x_future: (h, kx1) exogenous path."""
        A, Bx = self.lag_mats(B), self.exog_mats(B)
        c = B[-1] if const else np.zeros(self.n)
        yh = list((self.Y if y_hist is None else y_hist)[-self.p:])
        xh = [] if not Bx else list((self.X if x_hist is None else x_hist)[-self.q:]) if self.q else []
        out = []
        for t in range(h):
            y = c + sum(A[l] @ yh[-1 - l] for l in range(self.p))
            if Bx:
                xt = x_future[t]
                xs = [xt] + [xh[-1 - j] for j in range(self.q)]
                y = y + sum(Bx[j] @ xs[j] for j in range(self.q + 1))
                xh.append(xt)
            if shocks is not None:
                y = y + shocks[t]
            out.append(y)
            yh.append(y)
        return np.array(out)

    def forecast_mean(self, h, x_future=None, y_hist=None, x_hist=None):
        return self.iterate(self.B, h, x_future, y_hist=y_hist, x_hist=x_hist)

    def simulate(self, h, ndraws=1000, x_paths=None, seed=0):
        """Predictive draws (ndraws, h, n). x_paths: (ndraws, h, kx1) exogenous draws."""
        rng = np.random.default_rng(seed)
        out = np.empty((ndraws, h, self.n))
        for d in range(ndraws):
            B, S = self.draw(rng)
            sh = rng.multivariate_normal(np.zeros(self.n), S, size=h)
            out[d] = self.iterate(B, h, None if x_paths is None else x_paths[d], shocks=sh)
        return out

    def irf(self, shock: int, h: int, ndraws: int = 500, scale: float = 1.0, seed: int = 1):
        """Cholesky IRFs (kept draws, h+1, n), normalised so the impact on `shock` = scale."""
        rng = np.random.default_rng(seed)
        out = []
        for _ in range(ndraws):
            B, S = self.draw(rng)
            if not self.stable(B):
                continue
            P = np.linalg.cholesky(S)
            imp = P[:, shock] / P[shock, shock] * scale
            out.append(self.response(B, imp, h))
        return np.array(out)

    def response(self, B, impulse, h, x_dev=None):
        """Deviation path from an initial impulse and/or an exogenous deviation path."""
        A, Bx = self.lag_mats(B), self.exog_mats(B)
        ys = []
        for t in range(h + 1):
            y = np.zeros(self.n) if t else np.array(impulse, float)
            y = y + sum(A[l] @ ys[t - 1 - l] for l in range(self.p) if t - 1 - l >= 0)
            if x_dev is not None and Bx:
                y = y + sum(Bx[j] @ x_dev[t - j] for j in range(self.q + 1) if t - j >= 0)
            ys.append(y)
        return np.array(ys)
