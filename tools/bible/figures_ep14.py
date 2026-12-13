"""figures_ep14.py: figures only episode 14 (The Price Tag Office) shows.

Computed from tiny_book and rohan; nothing is typed in except the invented examples
(a €300 pure premium to load, a driver with a €1,000 technical price, a past-claims factor).
Rounding rule: every figure shown is computed from the rounded figures shown beside it.
"""
import rohan
import tiny_book

AGES = ["older", "young"]
BODIES = ["standard", "sports"]
NCB_UAE_REPORTED = [0.0, 0.10, 0.15, 0.20]  # market-facts 10 (reported, 2018 amendment)


def _r(v, places):
    return round(v + 0.0, places)


def off_balance():
    """The Tiny Motor Book's old tariff, the new relativities, and the rebalanced base."""
    ob = tiny_book.figures()["off_balance"]
    rel = tiny_book.figures()["fit"]["relativities"]
    old = ob["old_tariff"]
    new_base = ob["new_base"]
    cells = []
    for c in tiny_book.CELLS:
        young, sports = c["a"] == 1, c["b"] == 1
        old_rel = _r((old["young"] if young else 1) * (old["sports"] if sports else 1), 3)
        new_rel = _r((rel["young"] if young else 1) * (rel["sports"] if sports else 1), 6)
        old_price = _r(old["base"] * old_rel, 2)
        new_at_old = _r(old["base"] * new_rel, 2)
        new_price = _r(new_base * new_rel, 2)
        cells.append({
            "cell": "%s_%s" % (AGES[c["a"]], BODIES[c["b"]]), "exposure": c["exposure"],
            "old_relativity": old_rel, "new_relativity": new_rel,
            "old_price": old_price, "old_income": _r(c["exposure"] * old_price, 2),
            "new_at_old_base": new_at_old, "new_income_at_old_base": _r(c["exposure"] * new_at_old, 2),
            "new_price": new_price, "new_income": _r(c["exposure"] * new_price, 2),
            "change": _r(new_price / old_price - 1, 4),
        })
    exposure = sum(c["exposure"] for c in cells)
    cheaper = sum(c["exposure"] for c in cells if c["change"] < 0)
    check_total = _r(sum(c["new_income"] for c in cells), 2)
    return {
        "old_base": old["base"], "old_young": old["young"], "old_sports": old["sports"],
        "new_young": rel["young"], "new_sports": rel["sports"],
        "old_total": ob["old_total"], "new_total_at_old_base": ob["new_total_at_old_base"],
        "new_base": new_base, "factor": _r(ob["old_total"] / ob["new_total_at_old_base"], 4),
        "hidden_rise": _r(ob["new_total_at_old_base"] / ob["old_total"] - 1, 4),
        "wrong_inverted": _r(old["base"] * ob["new_total_at_old_base"] / ob["old_total"], 2),
        "cells": cells, "exposure": exposure, "cheaper_exposure": cheaper,
        "cheaper_share": _r(cheaper / exposure, 4), "check_total": check_total,
        "check_gap": _r(ob["old_total"] - check_total, 2),
    }


def rate_change(ob):
    """An overall rate change built in on top: the book needs 5% more income."""
    pct = 0.05
    base = _r(ob["new_base"] * (1 + pct), 2)
    return {"pct": pct, "base": base, "target_total": _r(ob["old_total"] * (1 + pct), 2),
            "forgot_off_balance": _r(ob["old_base"] * (1 + pct), 2),
            "forgot_total_rise": _r((1 + ob["hidden_rise"]) * (1 + pct) - 1, 4)}


def gross_example():
    """An invented policy: pure premium €300, fixed expense €30, variable 20%, profit 5%."""
    pp, fixed, v, p = 300.0, 30.0, 0.20, 0.05
    plr = _r(1 - v - p, 2)
    gross = _r((pp + fixed) / plr, 2)
    on_top = _r((pp + fixed) * (1 + v + p), 2)
    on_top_need = _r(pp + fixed + _r(v * on_top, 2) + _r(p * on_top, 2), 2)
    fixed_after = _r(pp / plr + fixed, 2)
    slider = []
    for k in range(10, 31, 2):
        vv = k / 100
        slider.append({"v": vv, "plr": _r(1 - vv - p, 2), "gross": _r((pp + fixed) / _r(1 - vv - p, 2), 2)})
    up = next(s for s in slider if abs(s["v"] - 0.22) < 1e-9)
    return {
        "pure": pp, "fixed": fixed, "variable": v, "profit": p, "plr": plr, "top": pp + fixed, "gross": gross,
        "variable_amount": _r(v * gross, 2), "profit_amount": _r(p * gross, 2),
        "on_top": on_top, "on_top_variable": _r(v * on_top, 2), "on_top_profit": _r(p * on_top, 2),
        "on_top_need": on_top_need, "on_top_short": _r(on_top_need - on_top, 2),
        "fixed_after": fixed_after, "fixed_after_variable": _r(v * fixed_after, 2),
        "fixed_after_profit": _r(p * fixed_after, 2),
        "fixed_after_need": _r(pp + fixed + _r(v * fixed_after, 2) + _r(p * fixed_after, 2), 2),
        "slider": slider, "up_v": 0.22, "up_plr": up["plr"], "up_gross": up["gross"],
        "up_points": 2, "up_variable_pct": _r(0.22 / 0.20 - 1, 4), "up_gross_pct": _r(up["gross"] / gross - 1, 4),
    }


def ncb():
    """The no-claim bonus scales and a driver whose technical price is €1,000."""
    india = rohan.figures()["ncb_scale"]
    price = 1000.0
    return {"india": india, "uae": NCB_UAE_REPORTED, "price": price,
            "india_prices": [_r(price * (1 - d), 2) for d in india],
            "uae_prices": [_r(price * (1 - d), 2) for d in NCB_UAE_REPORTED]}


def double_count():
    """Invented: a frequency model finds a claim last year means 1.30 × the frequency; the NCB
    then also withholds a 20% discount, so the tariff charges the claimer 1.30 ÷ 0.80 times as much."""
    factor, discount = 1.30, 0.20
    ratio = _r(factor / (1 - discount), 3)
    return {"factor": factor, "discount": discount, "claimer": _r(factor * 1.0, 2), "claim_free": _r(1 - discount, 2),
            "ratio": ratio, "added": _r(factor + discount, 2), "only_ncb": _r(1 / (1 - discount), 2),
            "overcharge": _r(ratio / factor - 1, 4)}


def rohan_tag():
    """Rohan's technical price, line by line, from the rounded figures before each line."""
    q = rohan.figures()
    f = q["od_frequency"]
    keys = ["driver_age=18-24", "body=sports", "location=metro", "young_x_sports"]
    steps = [f["base"]]
    for k in keys:
        steps.append(_r(steps[-1] * f["factors"][k], 5))
    sev = q["od_severity"]
    tl_part = _r(sev["p_total_loss"] * sev["total_loss_cost"], 2)
    partial_share = _r(1 - sev["p_total_loss"], 4)
    partial_part = _r(partial_share * sev["partial_severity"], 2)
    pd = q["tp_property_frequency"]
    bits = q["portfolio"]
    e = q["expenses"]
    plr = _r(1 - e["variable"] - e["profit"], 2)
    top = _r(q["pure_premium"] + e["fixed"], 2)
    gross = q["gross"]
    return {
        "factor_keys": keys, "factors": [f["factors"][k] for k in keys], "base": f["base"], "steps": steps,
        "od_frequency": f["frequency"], "value": q["profile"]["value"], "salvage": rohan.SALVAGE,
        "p_total_loss": sev["p_total_loss"], "total_loss_cost": sev["total_loss_cost"],
        "partial_share": partial_share, "partial_severity": sev["partial_severity"],
        "tl_part": tl_part, "partial_part": partial_part, "severity_sum": _r(tl_part + partial_part, 2),
        "od_severity": sev["severity"], "od": q["lines"]["own_damage"],
        "pd_frequency": pd["frequency"], "pd_severity": bits["pd_severity"], "pd": q["lines"]["tp_property"],
        "bi_ratio": bits["bi_to_pd_ratio"], "bi_frequency": q["tp_injury_frequency"],
        "bi_severity": bits["bi_capped_severity"], "bi": q["lines"]["tp_injury"],
        "large": q["lines"]["large_loss_load"], "cap": rohan.LARGE_CAP, "pure": q["pure_premium"],
        "fixed": e["fixed"], "variable": e["variable"], "profit": e["profit"], "plr": plr, "top": top,
        "gross": gross, "variable_amount": _r(e["variable"] * gross, 2), "profit_amount": _r(e["profit"] * gross, 2),
        "wrong_on_top": _r(top * (1 + e["variable"] + e["profit"]), 2),
        "wrong_fixed_after": _r(_r(q["pure_premium"] / plr, 2) + e["fixed"], 2),
        "ncb_years": q["profile"]["ncb_years"], "ncb_discount": q["ncb_discount"], "technical": q["after_ncb"],
        "quote": q["final_price"], "gap": _r(q["after_ncb"] - q["final_price"], 2),
        "quote_share": _r(q["final_price"] / q["after_ncb"], 4),
    }


def extra():
    ob = off_balance()
    return {"off_balance": ob, "rate_change": rate_change(ob), "gross": gross_example(), "ncb": ncb(),
            "double_count": double_count(), "rohan": rohan_tag()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
