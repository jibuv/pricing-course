# Guide 8: the Small Motor Book in Python. Save the generator (shown above) as small_book_sim.py
# in this folder first; it writes two CSV files. Then fit its models with statsmodels.
import subprocess
import sys

import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

subprocess.run([sys.executable, "small_book_sim.py"], check=True)
pol = pd.read_csv("small_book_policies.csv")
clm = pd.read_csv("small_book_claims.csv")
print(clm.peril.value_counts().to_string())

od = clm[clm.peril.isin(["od_partial", "od_total_loss"])].groupby("policy_id").size().rename("od_claims")
pol = pol.join(od, on="policy_id").fillna({"od_claims": 0})
x = ("C(driver_age, Treatment('25-39')) + C(body, Treatment('sedan'))"
     " + C(location, Treatment('other_urban')) + C(vehicle_age, Treatment('3-7'))")
fm = smf.glm("od_claims ~ " + x, data=pol, family=sm.families.Poisson(), offset=np.log(pol.exposure)).fit()
print("own-damage frequency relativities:")
print(np.exp(fm.params).round(3).to_string())

tl = clm[clm.peril.isin(["od_partial", "od_total_loss"])].merge(pol, on="policy_id")
tl["total"] = (tl.peril == "od_total_loss").astype(int)
lm = smf.glm("total ~ C(vehicle_age, Treatment('3-7')) + C(value_band, Treatment('15k-40k')) + C(body, Treatment('sedan'))",
             data=tl, family=sm.families.Binomial()).fit()
print("total-loss odds ratios:")
print(np.exp(lm.params).round(3).to_string())
