# Decision Log

## 07.12.2026 - Project initialization

- Development environment: PyCharm and Python.
- Version control: Git.
- Machine learning framework: TensorFlow/Keras.

## 07.12.2026 - Business Understanding

- Task: Regression.
- Target variable: MedInc.
- Model type: MLP.
- Success criterion: R² >= 0.70.
- The model will support, not replace, human decisions.

## AI Assistance

ChatGPT was used for project planning, environment
configuration and drafting the business understanding phase.
The generated content must be reviewed against the assignment.

## 07.12.2026 - Data Understanding

- Dataset: California Housing.
- Observations: 20640.
- Input features: 8.
- Missing values: 0.
- Duplicated rows: 0.
- Strongest correlation with MedInc: MedHouseVal (0.6881).
- Potential capped values: HouseAge and MedHouseVal.
- Extreme values were identified using the IQR method.
- Additional geographical and correlation analyses
  were performed.
- Next step: Data Preparation and Feature Engineering.

## 07.12.2026 - Data Cleaning and Splitting

- Capped values are retained because their true
  values are unknown.
- Extreme observations are retained.
- Logarithmic transformations will be investigated
  during feature engineering.
- Target variable: MedInc.
- Dataset split: 70% train, 15% validation, 15% test.
- Reproducibility ensured using SEED.
- Preprocessing parameters will be fitted only
  on the training data.


## 07.12.2026 - Feature Engineering

- Added BedroomRatio: AveBedrms / AveRooms.
- Added RoomsPerPerson: AveRooms / AveOccup.
- Applied log1p to Population, AveOccup,
  AveRooms and AveBedrms.
- Preserved original datasets for comparison.
- Increased the number of candidate features
  from 8 to 10.
- The same formulas will be implemented in
  the web application if selected.
- Feature effectiveness is pending validation.