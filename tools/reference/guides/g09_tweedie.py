# Guide 9: modelling the pure premium directly with a Tweedie GLM (variance power 1.6).
import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

df = pd.read_pickle("fremtpl2_clean.pkl")
train = df[~df.test].copy()
train["pp"] = train.capped / train.Exposure               # capped cost per car-year
formula = ("pp ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
           " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular')) + np.log(BM / 100)")
tw = smf.glm(formula, data=train, family=sm.families.Tweedie(var_power=1.6, link=sm.families.links.Log()),
             var_weights=train.Exposure).fit()
rel = np.exp(tw.params)
print("base pure premium:", round(rel.iloc[0], 2))
print("area F relativity:", round(rel["C(Area, Treatment('C'))[T.F]"], 3))
print("diesel relativity:", round(rel["C(VehGas, Treatment('Regular'))[T.Diesel]"], 3))
