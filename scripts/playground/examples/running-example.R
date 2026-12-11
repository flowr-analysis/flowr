# %% load the plotting package
library(ggplot2); theme_set(theme_minimal())

# %% read and clean the survey
data <- read.csv(text = "age,score\n17,3\n25,5\n40,8\n31,NA")
data <- na.omit(data)

# %% fit a model
model <- lm(score ~ age, data = data); summary(model); ggplot(data, aes(age, score)) + geom_point()

# %% keep adults only
data <- subset(data, age >= 18); nrow(data)

# %% free the memory
rm(data); gc()
