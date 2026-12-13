# Guide 7: from models to a tariff: pure premium, rebalancing, expenses and profit.
import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

df = pd.read_pickle("fremtpl2_clean.pkl")
sev = pd.read_pickle("fremtpl2_claims.pkl")
train = df[~df.test]
x = ("C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
     " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular'))")
fm = smf.glm("ClaimNb ~ " + x + " + np.log(BM / 100)", data=train, family=sm.families.Poisson(),
             offset=np.log(train.Exposure)).fit()
s = train[train.n > 0].assign(avg=lambda d: d.capped / d.n)
gm = smf.glm("avg ~ " + x, data=s, family=sm.families.Gamma(sm.families.links.Log()), var_weights=s.n).fit()
loading = sev.ClaimAmount.sum() / sev.Capped.sum()

unit = train.assign(Exposure=1.0)
pp = fm.predict(unit, offset=np.zeros(len(unit))) * gm.predict(unit) * loading
rebalance = train.cost.sum() / (pp * train.Exposure).sum()   # make total premium meet actual cost
print("rebalance factor:", round(rebalance, 4))

prof = pd.DataFrame({"DrivAge": [20, 45, 66], "VehAge": [2, 6, 12], "Area": ["F", "C", "A"],
                     "VehGas": ["Regular", "Diesel", "Regular"], "BM": [100.0, 50.0, 50.0]},
                    index=["young_city", "middle_town", "senior_rural"])
prof["DrivAgeBand"] = pd.cut(prof.DrivAge, [17, 21, 25, 30, 40, 50, 60, 70, 100]).astype(str)
prof["VehAgeBand"] = pd.cut(prof.VehAge, [-1, 1, 4, 10, 100]).astype(str)
f = fm.predict(prof, offset=np.zeros(3))
pure = f * gm.predict(prof) * loading * rebalance
gross = (pure + 30) / (1 - 0.20 - 0.05)
print(pd.DataFrame({"frequency": f.round(4), "pure premium": pure.round(2), "gross premium": gross.round(2)}).to_string())
