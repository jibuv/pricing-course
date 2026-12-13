"""fremtpl2_recipe.py: the one fixed recipe the Lab guides, Forum exercises and capstone share.

Dev-only (needs pandas, numpy, statsmodels, scikit-learn and network access to OpenML); never
shipped in the course. Every step is deterministic, so a learner following the guide's code gets
the same numbers: no random splits (test set = policies with IDpol mod 5 == 0).

Run: python3 tools/reference/fremtpl2_recipe.py   (prints the reference answers as JSON)
"""
import json
import os

import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

CAP = 100_000
DATA_HOME = os.path.join(os.path.dirname(__file__), "..", "..", ".data")
AGE_BANDS = [17, 21, 25, 30, 40, 50, 60, 70, 100]
VEH_BANDS = [-1, 1, 4, 10, 100]
FREQ = ("ClaimNb ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
        " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular')) + np.log(BM / 100)")
SEV = ("avg ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
       " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular'))")


def load():
    """Step 1 of every guide: load, clean and join (one row per policy)."""
    from sklearn.datasets import fetch_openml
    freq = fetch_openml(data_id=41214, as_frame=True, data_home=DATA_HOME).frame
    sev = fetch_openml(data_id=41215, as_frame=True, data_home=DATA_HOME).frame
    freq["IDpol"] = freq["IDpol"].astype(int)
    freq["VehGas"] = freq["VehGas"].astype(str).str.strip("'")
    freq["Area"] = freq["Area"].astype(str).str.strip("'")
    freq["Exposure"] = freq["Exposure"].clip(upper=1.0)
    sev["IDpol"] = sev["IDpol"].astype(int)
    sev["Capped"] = sev["ClaimAmount"].clip(upper=CAP)
    agg = sev.groupby("IDpol").agg(n=("ClaimAmount", "size"), cost=("ClaimAmount", "sum"),
                                   capped=("Capped", "sum")).reset_index()
    df = freq.merge(agg, on="IDpol", how="left")
    df[["n", "cost", "capped"]] = df[["n", "cost", "capped"]].fillna(0)
    # Use the claim count that has costs behind it, so frequency and severity agree.
    df["ClaimNb"] = df["n"].astype(int).clip(upper=4)
    df["DrivAgeBand"] = pd.cut(df.DrivAge, AGE_BANDS).astype(str)
    df["VehAgeBand"] = pd.cut(df.VehAge, VEH_BANDS).astype(str)
    df["BM"] = df.BonusMalus.clip(upper=150)
    df["test"] = df.IDpol % 5 == 0
    return df, sev


def frequency_model(train):
    return smf.glm(FREQ, data=train, family=sm.families.Poisson(), offset=np.log(train.Exposure)).fit()


def severity_model(train):
    s = train[train.n > 0].copy()
    s["avg"] = s.capped / s.n
    return smf.glm(SEV, data=s, family=sm.families.Gamma(sm.families.links.Log()), var_weights=s.n).fit()


def gini(y, pred, w):
    order = np.argsort(pred, kind="mergesort")
    x = np.r_[0, np.cumsum(w[order]) / w.sum()]
    c = np.r_[0, np.cumsum(y[order]) / y.sum()]
    return float(1 - np.sum((x[1:] - x[:-1]) * (c[1:] + c[:-1])))


PROFILES = {
    "young_city": {"DrivAge": 20, "VehAge": 2, "Area": "F", "VehGas": "Regular", "BonusMalus": 100},
    "middle_town": {"DrivAge": 45, "VehAge": 6, "Area": "C", "VehGas": "Diesel", "BonusMalus": 50},
    "senior_rural": {"DrivAge": 66, "VehAge": 12, "Area": "A", "VehGas": "Regular", "BonusMalus": 50},
}
EXPENSES = {"fixed": 30, "variable": 0.20, "profit": 0.05}


def profile_frame():
    p = pd.DataFrame(PROFILES).T.reset_index(names="profile")
    p["DrivAge"] = p.DrivAge.astype(int)
    p["VehAge"] = p.VehAge.astype(int)
    p["DrivAgeBand"] = pd.cut(p.DrivAge, AGE_BANDS).astype(str)
    p["VehAgeBand"] = pd.cut(p.VehAge, VEH_BANDS).astype(str)
    p["BM"] = p.BonusMalus.astype(float).clip(upper=150)
    return p


def answers():
    df, sev = load()
    train, test = df[~df.test], df[df.test]
    fm, sm_ = frequency_model(train), severity_model(train)
    rel = np.exp(fm.params)
    srel = np.exp(sm_.params)
    loading = float(sev.ClaimAmount.sum() / sev.Capped.sum())
    # Pure premium per car-year for every training policy, then rebalance to the actual cost.
    unit = train.assign(Exposure=1.0)
    pp_train = fm.predict(unit, offset=np.zeros(len(unit))) * sm_.predict(unit) * loading
    rebalance = float(train.cost.sum() / (pp_train * train.Exposure).sum())
    prof = profile_frame()
    f_p = fm.predict(prof, offset=np.zeros(len(prof)))
    s_p = sm_.predict(prof)
    pure = f_p * s_p * loading * rebalance
    gross = (pure + EXPENSES["fixed"]) / (1 - EXPENSES["variable"] - EXPENSES["profit"])
    pred_test = fm.predict(test, offset=np.log(test.Exposure)) / test.Exposure
    fm_small = smf.glm(FREQ.replace(" + np.log(BM / 100)", ""), data=train, family=sm.families.Poisson(),
                       offset=np.log(train.Exposure)).fit()
    lr_drop = float(fm_small.deviance - fm.deviance)
    return {
        "rows": int(len(df)), "train_rows": int(len(train)), "test_rows": int(len(test)),
        "train_frequency": round(float(train.ClaimNb.sum() / train.Exposure.sum()), 4),
        "freq_intercept": round(float(rel["Intercept"]), 4),
        "freq_rel_age_18_21": round(float(rel["C(DrivAgeBand, Treatment('(40, 50]'))[T.(17, 21]]"]), 3),
        "freq_rel_area_F": round(float(rel["C(Area, Treatment('C'))[T.F]"]), 3),
        "freq_rel_diesel": round(float(rel["C(VehGas, Treatment('Regular'))[T.Diesel]"]), 3),
        "freq_coef_log_bm": round(float(fm.params["np.log(BM / 100)"]), 3),
        "pearson_chi2_over_df": round(float(fm.pearson_chi2 / fm.df_resid), 3),
        "sev_intercept": round(float(srel["Intercept"]), 0),
        "sev_rel_age_18_21": round(float(srel["C(DrivAgeBand, Treatment('(40, 50]'))[T.(17, 21]]"]), 3),
        "large_loss_loading": round(loading, 4),
        "lr_test_log_bm": {"deviance_drop": round(lr_drop, 1), "df": 1},
        "test_gini": round(gini(test.ClaimNb.values, pred_test.values, test.Exposure.values), 3),
        "rebalance_factor": round(rebalance, 4),
        "profiles": {name: {"frequency": round(float(f), 4), "severity": round(float(s), 0),
                            "pure_premium": round(float(p), 2), "gross_premium": round(float(g), 2)}
                     for name, f, s, p, g in zip(prof.profile, f_p, s_p, pure, gross)},
        "expenses": EXPENSES, "cap": CAP,
    }


OUT = os.path.join(os.path.dirname(__file__), "fremtpl2_answers.json")

if __name__ == "__main__":
    result = answers()
    with open(OUT, "w") as handle:
        json.dump(result, handle, indent=1)
    print(json.dumps(result, indent=1))
