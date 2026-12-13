# Guide 5: goodness of fit: does ln(BM) earn its place? Likelihood ratio test, AIC, dispersion.
import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
from scipy.stats import chi2

df = pd.read_pickle("fremtpl2_clean.pkl")
train = df[~df.test]
base = ("ClaimNb ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
        " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular'))")
fit = lambda f: smf.glm(f, data=train, family=sm.families.Poisson(), offset=np.log(train.Exposure)).fit()
m0, m1 = fit(base), fit(base + " + np.log(BM / 100)")
drop = m0.deviance - m1.deviance
print("deviance drop:", round(drop, 1), "on 1 df | p-value:", chi2.sf(drop, 1))
print("AIC without / with:", round(m0.aic, 1), "/", round(m1.aic, 1))
print("Pearson chi2 / df:", round(m1.pearson_chi2 / m1.df_resid, 3))
