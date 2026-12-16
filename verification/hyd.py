"""Hydraulics / hydrology helper functions used to COMPUTE every numerical answer
in the CE341 question bank (no answer is typed by hand)."""
import math

g = 9.81
GAMMA = 9810.0  # N/m3


def bisect(f, lo, hi, tol=1e-10, it=300):
    flo = f(lo)
    for _ in range(it):
        mid = 0.5 * (lo + hi)
        fm = f(mid)
        if (fm > 0) == (flo > 0):
            lo, flo = mid, fm
        else:
            hi = mid
        if hi - lo < tol:
            break
    return 0.5 * (lo + hi)


# ---------- geometry ----------
def trap(B, m, y):
    """area, wetted perimeter, top width for trapezoid (m = side slope H:1V)"""
    A = (B + m * y) * y
    P = B + 2 * y * math.sqrt(1 + m * m)
    T = B + 2 * m * y
    return A, P, T


def manning_Q(A, P, n, S):
    R = A / P
    return (1 / n) * A * R ** (2 / 3) * math.sqrt(S)


def normal_depth_trap(Q, B, m, n, S, lo=1e-4, hi=50):
    return bisect(lambda y: manning_Q(*trap(B, m, y)[:2], n, S) - Q, lo, hi)


def yc_rect(q):
    return (q * q / g) ** (1 / 3)


def yc_tri(Q, m):
    return (2 * Q * Q / (g * m * m)) ** 0.2


def yc_trap(Q, B, m):
    return bisect(lambda y: Q * Q / g - (trap(B, m, y)[0] ** 3) / trap(B, m, y)[2], 1e-4, 50)


def E_rect(y, q):
    return y + q * q / (2 * g * y * y)


def alt_depth_rect(E, q, branch):
    yc = yc_rect(q)
    f = lambda y: E_rect(y, q) - E
    if branch == "sub":
        return bisect(f, yc, 50)
    return bisect(f, 1e-4, yc)


# ---------- hydraulic jump ----------
def jump_ratio(F1):
    return 0.5 * (-1 + math.sqrt(1 + 8 * F1 * F1))


def jump_loss(y1, y2):
    return (y2 - y1) ** 3 / (4 * y1 * y2)


# ---------- groundwater ----------
def unconfined_K(Q, r1, h1, r2, h2):
    return Q * math.log(r2 / r1) / (math.pi * (h2 * h2 - h1 * h1))


def confined_dh(Q, K, b, r1, r2):
    return Q * math.log(r2 / r1) / (2 * math.pi * K * b)
