"""spine.py: the concept spine, the single list of every term the course teaches and
the episode that first introduces it. tools/checks/term_order.py scans each episode's
files and fails if a term appears before the episode that introduces it, so no page
uses a word the learner has not met yet.

Each entry: (term, episode, searchable, glossary)
  searchable: True to check this term's spelling in files (False for words too common to
              scan, or that also appear in code, e.g. "interaction", "floor", "weights")
  glossary:   True if the term must have a glossary entry
Matching ignores case unless the term has capitals after its first letter (e.g. "GLM").
"""

SPINE = [
    # 1 What insurance pricing is
    ("premium", 1, False, True), ("claim", 1, False, True), ("expected cost", 1, True, True),
    ("exposure", 1, True, True), ("car-year", 1, True, True), ("frequency", 1, True, True),
    ("severity", 1, True, True), ("pure premium", 1, True, True), ("loss cost", 1, True, True),
    ("burning cost", 1, True, True), ("loss ratio", 1, True, True), ("rating factor", 1, True, True),
    ("tariff", 1, True, True), ("Tiny Motor Book", 1, True, True), ("Small Motor Book", 1, True, True),
    ("exposure-weighted average", 1, True, True), ("own damage", 1, True, True), ("third party", 1, True, True),
    # 2 Data and exposure
    ("earned exposure", 2, True, True), ("written premium", 2, True, True), ("earned premium", 2, True, True),
    ("trend", 2, False, True), ("trend factor", 2, True, True), ("claims inflation", 2, True, True),
    ("IBNR", 2, True, True), ("development factor", 2, True, True), ("ultimate", 2, False, True),
    ("large-loss capping", 2, True, True), ("on-levelling", 2, True, True), ("incurred", 2, True, True),
    # 3 The probability you need
    ("random variable", 3, True, True), ("expected value", 3, True, True), ("variance", 3, True, True),
    ("standard deviation", 3, True, True), ("Poisson", 3, True, True), ("factorial", 3, True, True),
    ("natural logarithm", 3, True, True), ("overdispersion", 3, True, True), ("quasi-Poisson", 3, True, True),
    ("negative binomial", 3, True, True), ("Gamma distribution", 3, True, True),
    ("coefficient of variation", 3, True, True), ("skewed", 3, False, True), ("Bernoulli", 3, True, True),
    ("binomial", 3, True, True), ("dispersion parameter", 3, True, True),
    # 4 From regression to GLM
    ("least squares", 4, True, True), ("GLM", 4, True, True), ("generalised linear model", 4, True, True),
    ("linear predictor", 4, True, True), ("link function", 4, True, True), ("log link", 4, True, True),
    ("logit", 4, True, True), ("dummy variable", 4, True, True), ("base level", 4, True, True),
    ("relativity", 4, True, True), ("relativities", 4, True, True), ("design matrix", 4, True, True),
    ("variance function", 4, True, True), ("coefficient", 4, False, True), ("base rate", 4, True, True),
    # 5 Fitting by maximum likelihood
    ("likelihood", 5, True, True), ("maximum likelihood", 5, True, True), ("log-likelihood", 5, True, True),
    ("derivative", 5, True, True), ("balance property", 5, True, True), ("minimum bias", 5, True, True),
    ("Bailey", 5, True, True), ("IRLS", 5, True, True), ("Newton's method", 5, True, True),
    # 6 The frequency model
    ("offset", 6, True, True), ("one-way", 6, True, True), ("confounding", 6, True, True),
    ("Simpson's paradox", 6, True, True), ("rebasing", 6, True, True),
    # 7 Severity and large losses
    ("weights", 7, False, True), ("Gamma GLM", 7, True, True), ("median", 7, True, True),
    ("percentile", 7, True, True), ("excess loading", 7, True, True), ("large loss", 7, True, True),
    ("limited expected value", 7, True, True),
    # 8 Splitting the claim
    ("peril", 8, True, True), ("bodily injury", 8, True, True), ("total loss", 8, True, True),
    ("constructive total loss", 8, True, True), ("salvage", 8, True, True), ("propensity", 8, True, True),
    ("logistic regression", 8, True, True), ("odds", 8, True, True), ("odds ratio", 8, True, True),
    ("log-odds", 8, True, True), ("logistic function", 8, True, True), ("ROC", 8, True, True),
    ("AUC", 8, True, True), ("calibration", 8, False, True), ("IDV", 8, True, True),
    ("insured declared value", 8, True, True),
    # 9 Goodness of fit
    ("deviance", 9, True, True), ("saturated model", 9, True, True), ("likelihood ratio test", 9, True, True),
    ("chi-square", 9, True, True), ("degrees of freedom", 9, True, True), ("p-value", 9, True, True),
    ("AIC", 9, True, True), ("BIC", 9, True, True), ("standard error", 9, True, True),
    ("confidence interval", 9, True, True), ("Wald test", 9, True, True), ("scaled deviance", 9, True, True),
    # 10 Diagnostics
    ("residual", 10, False, True), ("Pearson residual", 10, True, True), ("deviance residual", 10, True, True),
    ("actual versus expected", 10, True, True), ("A/E", 10, True, True), ("lift chart", 10, True, True),
    ("double lift", 10, True, True), ("Lorenz curve", 10, True, True), ("Gini", 10, True, True),
    ("overfitting", 10, True, True), ("out-of-sample", 10, True, True), ("out-of-time", 10, True, True),
    ("validation", 10, False, True), ("decile", 10, True, True),
    # 11 Better rating factors
    ("interaction", 11, False, True), ("banding", 11, True, True), ("spline", 11, True, True),
    ("aliasing", 11, True, True), ("multicollinearity", 11, True, True), ("credibility", 11, True, True),
    ("Bühlmann", 11, True, True), ("territory smoothing", 11, True, True), ("regularisation", 11, True, True),
    ("ridge", 11, True, True), ("lasso", 11, True, True), ("elastic net", 11, True, True),
    ("cross-validation", 11, True, True),
    # 12 Thin data: bodily injury
    ("thin data", 12, True, True), ("borrowing strength", 12, True, True), ("attritional", 12, True, True),
    ("large-loss load", 12, True, True), ("Pareto", 12, True, True), ("pooling", 12, True, True),
    ("mean excess", 12, True, True),
    # 13 Pure premium and Tweedie
    ("Tweedie", 13, True, True), ("compound Poisson", 13, True, True), ("variance power", 13, True, True),
    ("profile likelihood", 13, True, True),
    # 14 From model to tariff
    ("off-balance", 14, True, True), ("gross premium", 14, True, True), ("fixed expense", 14, True, True),
    ("variable expense", 14, True, True), ("profit loading", 14, True, True),
    ("permissible loss ratio", 14, True, True), ("no-claim bonus", 14, True, True), ("NCB", 14, True, True),
    ("technical price", 14, True, True), ("rate level", 14, True, True),
    # 15 Impact and regulation
    ("dislocation", 15, True, True), ("price capping", 15, True, True), ("premium band", 15, True, True),
    ("proxy discrimination", 15, True, True), ("retention", 15, True, True), ("elasticity", 15, True, True),
    ("detariffed", 15, True, True), ("rate filing", 15, True, True), ("price optimisation", 15, True, True),
    ("cross-subsidy", 15, True, True),
    # 16 Beyond GLMs
    ("GAM", 16, True, True), ("decision tree", 16, True, True), ("gradient boosting", 16, True, True),
    ("gradient descent", 16, True, True), ("learning rate", 16, True, True), ("SHAP", 16, True, True),
    ("Shapley", 16, True, True), ("telematics", 16, True, True), ("usage-based insurance", 16, True, True),
    # 17 Traps and failures
    ("leakage", 17, True, True), ("selection bias", 17, True, True),
]


def introduced_in():
    return {term: ep for term, ep, _, _ in SPINE}
