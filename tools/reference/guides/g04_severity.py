# Guide 4: a Gamma severity GLM on capped claims, weighted by claim count; the large-loss loading.
import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

df = pd.read_pickle("fremtpl2_clean.pkl")
sev = pd.read_pickle("fremtpl2_claims.pkl")
s = df[(~df.test) & (df.n > 0)].copy()
s["avg"] = s.capped / s.n                                 # average capped claim per policy
formula = ("avg ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
           " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular'))")
gm = smf.glm(formula, data=s, family=sm.families.Gamma(sm.families.links.Log()), var_weights=s.n).fit()
rel = np.exp(gm.params)
print("base severity:", round(rel.iloc[0]))
print("age 18-21 severity relativity:", round(rel["C(DrivAgeBand, Treatment('(40, 50]'))[T.(17, 21]]"], 3))
print("large-loss loading:", round(sev.ClaimAmount.sum() / sev.Capped.sum(), 4))
print("claims above the cap:", int((sev.ClaimAmount > 100_000).sum()))
