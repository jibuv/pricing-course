"""figures_ep01.py: figures only episode 1 shows (the rest come from tiny_book and rohan)."""


def extra():
    drivers, claims, avg = 1000, 80, 2500
    months = [12, 6, 3, 9]
    exposures = [m / 12 for m in months]
    premium_collected = 1500000
    tiny_cost = 1038000
    return {
        "crowd": {"drivers": drivers, "claims": claims, "average_claim": avg, "total_cost": claims * avg,
                  "per_driver": claims * avg / drivers, "frequency": claims / drivers},
        "cars": {"months": months, "exposures": exposures, "total": sum(exposures)},
        "april_car": {"months": 9, "exposure": 0.75},
        "loss_ratio": {"premium": premium_collected, "claims": tiny_cost,
                       "ratio": round(tiny_cost / premium_collected, 3)},
    }
