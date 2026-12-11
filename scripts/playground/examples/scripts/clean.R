# drop the incomplete rows of what load.R read
clean <- na.omit(raw)
clean$ratio <- clean$Sepal.Length / clean$Sepal.Width
