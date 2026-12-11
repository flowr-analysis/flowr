# fit a model on the cleaned data of clean.R
fit <- lm(ratio ~ Species, data = clean)
summary(fit)
