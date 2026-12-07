# Decision Log

## 07.12.2026 - Project Initialization

- Development environment: PyCharm and Python.
- Version control: Git.
- Machine learning framework: TensorFlow/Keras.
- Development and experimentation environment: Jupyter Notebook.
- Project methodology: CRISP-DM.
- The final product will be a web application for median income prediction.

## 07.12.2026 - Business Understanding

- Task: Regression.
- Target variable: MedInc.
- Model type: Multilayer Perceptron (MLP).
- Success criterion: R² >= 0.70 on the test dataset.
- Client: Regional social assistance agency.
- The model will estimate median household income based on housing characteristics and geographical location.
- The model will support, not replace, human decisions.
- Overestimating income may result in insufficient social assistance.
- Underestimating income may result in inefficient resource allocation.
- The dataset is limited to California and represents historical data from 1990.

## 07.12.2026 - Data Understanding

- Dataset: California Housing.
- Observations: 20640.
- Original input features: 8.
- Missing values: 0.
- Duplicated rows: 0.
- Strongest correlation with MedInc: MedHouseVal (0.6881).
- Potential capped values: HouseAge, MedHouseVal and MedInc.
- Extreme values were identified using the IQR method.
- Extreme observations were found in AveRooms, AveBedrms, AveOccup and Population.
- Geographical and correlation analyses were performed.
- Income distribution and relationships between features were investigated.
- Geographical differences in median income were identified.
- Nonlinear relationships motivated the selection of an MLP model.

## 07.12.2026 - Data Cleaning and Splitting

- Capped values are retained because their true values are unknown.
- Extreme observations are retained because they may represent real housing conditions.
- Removing extreme observations could result in information loss.
- Logarithmic transformations were selected as an alternative to removing outliers.
- Target variable: MedInc.
- Dataset split: 70% train, 15% validation, 15% test.
- Training observations: 14448.
- Validation observations: 3096.
- Test observations: 3096.
- Reproducibility ensured using SEED.
- Preprocessing parameters are fitted only on the training data.
- Validation data is used for model selection.
- Test data is reserved for final evaluation.
- Data leakage must be avoided.

## 07.12.2026 - Feature Engineering

- Added BedroomRatio: AveBedrms / AveRooms.
- Added RoomsPerPerson: AveRooms / AveOccup.
- Applied log1p to Population, AveOccup, AveRooms and AveBedrms.
- Logarithmic transformations reduce the influence of highly skewed distributions.
- Protected division is used to avoid division by zero.
- Preserved original datasets for experimental comparison.
- Increased the number of candidate features from 8 to 10.
- Geographical coordinates are retained as input features.
- The original values of transformed features are used when calculating derived features.
- The same formulas will be implemented in the web application.

## 07.12.2026 - Feature Scaling

- Selected StandardScaler for numerical input features.
- Scaling parameters are calculated only from the training dataset.
- Validation and test datasets are transformed using the training parameters.
- Original and engineered feature sets are scaled separately for comparison.
- The feature order must remain identical during training and deployment.
- Preprocessing parameters are prepared for preprocessing.json.
- Feature engineering and scaling will be performed outside the neural network.

## 07.12.2026 - Feature Engineering Validation

Compared the original and engineered feature sets using Ridge Regression.

| Feature set | Features | MAE | RMSE | R² |
|---|---:|---:|---:|---:|
| Original features | 8 | 0.6348 | 0.9531 | 0.7359 |
| Engineered features | 10 | 0.6220 | 0.9002 | 0.7643 |

### Decision

- Selected the engineered feature set containing 10 features.
- RMSE decreased by approximately 5.55%.
- R² increased from 0.7359 to 0.7643.
- The experiment supports the use of logarithmic transformations and derived features.
- Ridge Regression was used for feature comparison, not as the final model.
- The original feature set was not selected for further MLP training.

## 07.12.2026 - Naive Baseline

- Implemented a naive regression baseline.
- The baseline predicts the mean median income calculated from the training dataset.
- Evaluated the baseline using MAE, RMSE and R².
- The baseline provides a reference for evaluating neural network performance.
- The final neural network should outperform the naive baseline.
- A separate comparison on the test dataset will be performed during Phase 5.

## 07.12.2026 - Model Architecture Design

Three substantially different MLP architectures were selected for experimental comparison.

### Architecture A - Shallow and Wide MLP

- Input: 10 features.
- Hidden layer: Dense 128 with ReLU.
- Output layer: Dense 1 with linear activation.
- Total parameters: 1537.
- Expected advantages: small model size, simple architecture and fast inference.
- Expected limitation: reduced ability to learn complex relationships compared with deeper architectures.

### Architecture B - Deep and Narrow MLP

- Input: 10 features.
- Hidden layers: Dense 64, Dense 32 and Dense 16.
- Hidden activation: ReLU.
- Output layer: Dense 1 with linear activation.
- Total parameters: 3329.
- Expected advantage: improved learning of complex nonlinear relationships.
- Expected limitation: additional architectural complexity.

### Architecture C - Regularized MLP

- Input: 10 features.
- First hidden layer: Dense 128 with ReLU.
- BatchNormalization layer.
- Dropout layer with rate 0.1.
- Second hidden layer: Dense 64 with ReLU.
- Dropout layer with rate 0.1.
- Output layer: Dense 1 with linear activation.
- Total parameters: 10241.
- Expected advantages: improved generalization and reduced overfitting.
- Expected limitation: larger model size.

## 07.12.2026 - Training Configuration

- Optimizer: Adam.
- Learning rate: 0.001.
- Loss function: Mean Squared Error (MSE).
- Evaluation metrics: MAE, RMSE and R².
- Hidden layer activation: ReLU.
- Output layer activation: Linear.
- Maximum epochs: 150.
- Batch size: 64.
- EarlyStopping patience: 15.
- EarlyStopping monitors validation loss.
- Best validation weights are restored.
- All architectures use the same training and validation datasets.
- Random seeds are used to improve reproducibility.
- All models are trained from scratch.
- No pretrained models are used.

## 07.12.2026 - Architecture Experiments

The three architectures were trained and evaluated under comparable conditions.

### Validation Results

| Model | MAE | RMSE | R² |
|---|---:|---:|---:|
| A | 0.5586 | 0.7930 | 0.8171 |
| B | 0.5653 | 0.7983 | 0.8147 |
| C | 0.5642 | 0.7843 | 0.8211 |

### Model Complexity and Performance

| Model | Parameters | Size (KB) | Epochs | Training (s) | Latency (ms) |
|---|---:|---:|---:|---:|---:|
| A | 1537 | 38.8 | 150 | 34.8 | 39.33 |
| B | 3329 | 69.1 | 64 | 16.5 | 37.13 |
| C | 10241 | 153.2 | 45 | 13.9 | 37.55 |

### Experimental Observations

- Architecture A achieved the lowest MAE.
- Architecture A has the smallest number of parameters and the smallest file size.
- Architecture B did not improve prediction quality compared with Architecture A.
- Increasing network depth does not necessarily improve performance.
- Architecture B achieved the shortest measured inference time.
- Architecture C achieved the lowest validation RMSE.
- Architecture C achieved the highest validation R².
- Architecture C completed training in the shortest measured time.
- EarlyStopping reduced the number of training epochs for architectures B and C.
- Training and inference times depend on the hardware and software environment.

## 07.12.2026 - Final Architecture Selection

- Selected Architecture C as the final model.
- Primary selection criterion: lowest validation RMSE.
- Secondary criteria: R², MAE, model size and inference latency.
- Selected model validation RMSE: 0.7843.
- Selected model validation MAE: 0.5642.
- Selected model validation R²: 0.8211.
- Architecture C is approximately four times larger than Architecture A.
- The larger model size was accepted in exchange for improved RMSE.
- Architecture A remains a suitable alternative for resource-constrained environments.
- Architecture B was rejected because its additional depth did not improve prediction quality.
- The final architecture was selected without using test data.
- Achievement of the client's success criterion must be confirmed on the test dataset.

## 07.12.2026 - Literature Review

Selected scientific publication:

Gorishniy, Y., Rubachev, I., Khrulkov, V., & Babenko, A. (2021). Revisiting Deep Learning Models for Tabular Data. NeurIPS 2021.

Reference: https://arxiv.org/abs/2106.11959

- The publication investigates deep learning architectures for tabular data.
- The compared architectures include MLP, ResNet and FT-Transformer.
- California Housing is included in the experimental datasets.
- The publication demonstrates that MLP models can provide competitive results on tabular data.
- More complex architectures do not guarantee superior results on every dataset.
- The publication predicts housing values, while our project predicts median household income.
- Direct numerical comparison is not appropriate because the target variables differ.
- Our project applies a similar experimental approach by comparing architectures under consistent conditions.
- Regularization and validation-based model selection are used.
- ResNet, FT-Transformer and hyperparameter optimization are possible directions for future research.

## 07.12.2026 - Final Model Training

- The final model uses Architecture C.
- Input dimension: 10.
- Output dimension: 1.
- Total model parameters: 10241.
- Trainable parameters: 9985.
- Non-trainable parameters: 256.
- Optimizer parameters are not included in the architecture parameter count.
- The selected training configuration is retained.
- EarlyStopping is used to restore the best validation weights.
- The final model has been trained.
- Final test evaluation remains pending.
- Predictions will be converted to USD by multiplying MedInc by 10000.

## 07.12.2026 - Architecture and Data Pipeline Visualization

- Generated architecture descriptions from the Keras models.
- Used model.summary() to inspect layer shapes and parameter counts.
- Prepared Mermaid descriptions for architecture visualization.
- Prepared a diagram describing the complete data pipeline.
- The pipeline consists of raw input, input validation, feature engineering, logarithmic transformations, scaling, model prediction and conversion to USD.
- The final architecture diagram will be included in the About the Model section of the web application.
- PNG or SVG rendering must be verified before final submission.

## 07.12.2026 - Problems and Troubleshooting

### Undefined preprocessing variable

- Problem: NameError for X_train_fe_scaled.
- Cause: The required preprocessing variable was unavailable in the active notebook session.
- Solution: Execute the preprocessing cells before the modeling cells.
- Decision: Execute notebook cells sequentially to ensure all required variables are initialized.

### Mermaid diagram syntax error

- Problem: IncompleteInputError while defining the pipeline diagram.
- Cause: An unclosed multiline Python string.
- Solution: Close the multiline string correctly and add the Mermaid formatting separately.
- Decision: Keep Mermaid diagram definitions separate from Markdown formatting.

### Experiment execution order

- Problem: Notebook execution order may produce missing variables or inconsistent displayed results.
- Decision: Execute the complete notebook from beginning to end before final submission.

### Performance measurement variability

- Training and inference times changed between notebook executions.
- The latest recorded experiment results are used in the documentation.
- Performance measurements are dependent on the execution environment.
- Browser inference latency will be measured separately during deployment.

## 07.12.2026 - Planned Web Application Design

- Product: Interactive California Income Map.
- Target user: Social assistance agency analyst.
- Primary device: Desktop or laptop computer.
- Planned interface: Interactive map, numerical input fields and prediction results.
- The user will select a geographical location and enter housing characteristics.
- The application will calculate derived features automatically.
- The application will apply the same preprocessing parameters as the trained model.
- Predictions will be displayed in USD.
- What-if scenarios will allow users to modify housing characteristics.
- Prediction uncertainty will be displayed using an error estimate derived from model evaluation.
- The uncertainty estimate must not be presented as a guaranteed confidence interval.
- The About the Model section will describe the architecture, dataset and limitations.
- The application must warn users against using predictions as the sole basis for social assistance decisions.
- Final deployment and publication remain pending.

## 07.12.2026 - AI Assistance and Transparency

ChatGPT was used to assist with:

- Project planning and task organization.
- Python environment configuration.
- Git workflow and commit message preparation.
- Drafting Business Understanding documentation.
- Data preprocessing and feature engineering suggestions.
- Neural network architecture implementation.
- Training and evaluation code preparation.
- Debugging Python and Jupyter Notebook errors.
- Architecture comparison and interpretation.
- Scientific literature selection.
- Mermaid diagram preparation.
- Documentation and decision log preparation.

Verification approach:

- Execute generated code in the local development environment.
- Compare generated code with the assignment requirements.
- Inspect actual notebook outputs and experiment results.
- Verify architecture parameters using model.summary().
- Check preprocessing consistency between training and deployment.
- Review generated explanations and scientific references.
- Ensure all team members understand the implemented solution.
- Do not report unverified or fabricated experimental results.

## 07.12.2026 - Current Project Status

- Phase 1 - Business Understanding: completed.
- Phase 2 - Data Understanding: completed.
- Phase 3 - Data Preparation: completed.
- Phase 4 - Modeling: completed, subject to final diagram and documentation verification.
- Phase 5 - Model Evaluation: pending.
- Phase 6 - Deployment: pending.

## 07.12.2026 - Final Model Evaluation

- Evaluated the final MLP on 3096 held-out test observations.
- Test MAE: 0.5718.
- Test RMSE: 0.8416.
- Test R²: 0.8080.
- Test MAE in USD: 5718.00.
- Test RMSE in USD: 8415.50.
- Client success criterion: R² >= 0.70.
- The success criterion was achieved.
- No model parameters were modified using the test dataset.

## 07.12.2026 - Baseline Comparison

| Model | MAE (USD) | RMSE (USD) | R² |
|---|---:|---:|---:|
| Naive baseline | 14216.64 | 19203.74 | Approximately 0 |
| Final MLP | 5718.00 | 8415.50 | 0.8080 |

- RMSE improvement: 56.18%.
- MAE improvement: approximately 59.78%.
- The final MLP significantly outperformed the naive baseline.
- Decision: Retain Architecture C for deployment.

## 07.12.2026 - Residual Analysis

- Residual definition: actual income minus predicted income.
- Positive residuals indicate underestimation.
- Negative residuals indicate overestimation.
- Mean residual: 1640.77 USD.
- Underestimated observations: 1891.
- Overestimated observations: 1205.
- Generated an actual versus predicted income plot.
- Generated a residual distribution histogram.
- Generated a geographical residual map.
- Identified an overall tendency towards underestimation.

## 07.12.2026 - Analysis of Largest Prediction Errors

- Investigated the ten observations with the largest absolute prediction errors.
- Maximum absolute error: 131175.99 USD.
- Actual income of the worst observation: 16250 USD.
- Predicted income: approximately 147425.99 USD.
- Average occupancy of the worst observation: 63.75.
- Compared median feature values of the worst ten observations with the complete test dataset.
- Large errors were associated with some atypical housing and demographic characteristics.
- The worst ten observations had higher median house values, more rooms and smaller median populations.
- Additional geographical information would be required to identify specific neighborhood types.
- Decision: Include visible uncertainty warnings in the web application.

## 07.12.2026 - Research Question and Feature Importance

Research question: Which input features have the greatest influence on the accuracy of the final model?

Hypothesis: MedHouseVal will be among the most important features because of its strong correlation with MedInc.

Method: Permutation Feature Importance with five repetitions per original input feature.

| Feature | Increase in RMSE (USD) |
|---|---:|
| AveRooms | 18170.65 |
| AveBedrms | 11263.21 |
| MedHouseVal | 6501.60 |
| Longitude | 2687.35 |
| Latitude | 2601.97 |
| HouseAge | 651.65 |
| Population | 114.77 |
| AveOccup | -8.22 |

### Findings and Decisions

- AveRooms was identified as the most influential feature.
- AveBedrms was the second most influential feature.
- MedHouseVal was the third most influential feature.
- The initial hypothesis was partially confirmed.
- Geographical coordinates contributed to model accuracy.
- Derived features were recalculated after each permutation.
- Feature importance may be affected by correlated features and unrealistic feature combinations.
- The small negative importance of AveOccup may reflect random variation.
- Decision: Retain all ten model input features.
- The experiment was used for interpretation, not further model selection.
- Feature importance does not establish causality.

## 07.12.2026 - Custom What-if Scenarios

- Created a synthetic baseline using median training feature values.
- Baseline predicted income: 38067.32 USD.
- Defined five scenarios before evaluating model predictions.

| Scenario | Expected effect | Predicted income (USD) | Change |
|---|---|---:|---:|
| Gentrification | Increase | 48419.90 | +27.20% |
| Larger houses | Increase | 51384.46 | +34.98% |
| Overcrowding | Decrease | 38333.70 | +0.70% |
| Housing price decline | Decrease | 26468.79 | -30.47% |
| Newer buildings | Possible increase | 42331.40 | +11.20% |

### Findings and Decisions

- Four of the five scenarios matched the expected direction.
- The overcrowding scenario did not confirm the initial expectation.
- Increasing average occupancy produced a small increase instead of a decrease.
- Housing value and room count changes produced substantial changes in predicted income.
- The model demonstrated mostly reasonable behavior under the selected scenarios.
- What-if predictions represent learned statistical relationships rather than causal effects.
- Decision: Include interactive what-if functionality in the web application.

## 07.12.2026 - Evaluation Limitations

- The dataset represents historical conditions from 1990.
- The model is geographically limited to California.
- Extreme observations can produce large prediction errors.
- A high R² does not guarantee accurate predictions for every neighborhood.
- Test RMSE can be used as an approximate indication of typical prediction error.
- RMSE must not be presented as a guaranteed prediction interval.
- The model should support human analysis rather than automatically determine social assistance allocation.

## 07.12.2026 - AI Assistance Update

ChatGPT assisted with:

- Error analysis implementation.
- Interpretation of residuals.
- Permutation Feature Importance implementation.
- Custom what-if scenario design.
- Baseline comparison.
- Interpretation of actual experiment outputs.
- Phase 5 documentation.
- Decision log preparation.

Verification:

- All evaluation experiments were executed in the notebook.
- Reported numerical results were obtained from the executed notebook cells.
- Predictions were compared with actual test values.
- Feature importance results were reviewed.
- Scenario predictions were compared with predefined expectations.
- Limitations and unexpected results were documented.

## 07.12.2026 - Phase 5 Completion

- Phase 1 - Business Understanding: completed.
- Phase 2 - Data Understanding: completed.
- Phase 3 - Data Preparation: completed.
- Phase 4 - Modeling: completed, subject to final diagram verification.
- Phase 5 - Model Evaluation: completed.
- Phase 6 - Deployment: pending.

## 07.12.2026 - Model Export and Deployment Preparation

- Successfully exported the final MLP model.
- Saved the trained model in Keras and TensorFlow SavedModel formats.
- Maximum prediction difference between the original model and SavedModel: 0.0.
- Successfully converted the SavedModel to TensorFlow.js Graph Model format.
- Generated model.json, group1-shard1of1.bin and preprocessing.json.
- Generated a ZIP archive containing the exported model.
- TensorFlow deprecation warnings did not prevent successful export.
- Selected client-side inference using TensorFlow.js.
- Selected HTML, CSS and JavaScript for the web application.
- Selected Leaflet and OpenStreetMap for interactive geographical visualization.
- Selected the docs directory for GitHub Pages deployment.
- Browser-based prediction verification remains pending.


## Model integration - latest supplied export
- Integrated matching graph, binary weights and preprocessing configuration from the latest export.
- Latest export metrics: MAE USD 5671.71, RMSE USD 8198.08, R² 0.8177564.
- Independently checked graph weights and three reference predictions with NumPy; browser verification remains pending.
- Earlier notebook evaluation outputs refer to a different training run and must be reconciled before submission.


## 07.12.2026 - Browser Inference Verification

- Identified a prediction mismatch during TensorFlow.js inference.
- Initial maximum prediction difference: 1.9110825061798096.
- Switched the TensorFlow.js backend to CPU.
- Replaced executeAsync() with execute() and explicitly selected the Identity output node.
- Maximum preprocessing difference: 0.0000017408226092516244.
- Final maximum prediction difference: 0.000002384185791015625.
- All three reference test examples passed successfully.
- Retained the original trained model and weights without retraining.
- Selected CPU inference for reliable browser execution.
- Confirmed numerical consistency between Python and JavaScript predictions.
- Full functional testing remains pending.

## 07.12.2026 — Синхронизация с внедрения модел

- Notebook-ът вече зарежда `california_income_map/model.keras` чрез `keras.models.load_model(..., compile=False)` и проверява 10 241 параметъра; няма обучение на финалния модел.
- Историческите A/B/C експерименти са запазени; повторното им обучение е изключено по подразбиране. Историческите криви не се приписват на наличните deployed weights.
- Повторното TensorFlow.js конвертиране и записът на теглата са заменени с read-only проверки. Артефакти в `docs/model/` остават изисквани за статичния сайт.
- Добавени са проверка на scaler спрямо preprocessing JSON, суровите първи test примери, Python `app_logic`, проверка на 3 reference вход/изхода и изчисление на 5 сценария.
- Премахнати са старите статични Phase 5 резултати от различна версия на теглата; актуалните резултати се получават при notebook изпълнение.
- Извлечени са вградените notebook PNG изображения в `documentation_assets/`, без преоразмеряване; добавен е `figure_index.md` и копие на pipeline SVG.
- `.gitignore` вече не изключва `california_income_map/`, защото `model.keras` и SavedModel са нужни за възпроизвеждане.
- Проверка за изпълнение е ограничена: достъпният Python 3.12 няма TensorFlow, Keras, pandas или scikit-learn; системният Python 3.11 alias връща Access denied. Поради това моделно изпълнение, метрики, сценарии и обновени фигури не са потвърдени в тази среда. Референтните стойности от JSON не са представени като новоизчислени резултати.
- Съществуващият browser verifier използва CPU backend и `Identity`; верификацията не е изключена и толерансът не е променен.


## Независима проверка на записаните тегла

Изчисления чрез NumPy и HDF5, без обучение и без промяна на модела. Параметри: 10 241. Максимална разлика за стандартизираните примери: 2.384185791015625e-07; за суровите входове: 2.86102294921875e-06.

| Сценарий | USD | Промяна |
|---|---:|---:|
| Базова | 37,427.38 | +0.00% |
| Джентрификация | 48,201.89 | +28.79% |
| По-големи жилища | 51,251.93 | +36.94% |
| Пренаселеност | 37,360.62 | -0.18% |
| Спад на цените | 26,291.49 | -29.75% |
| По-нови сгради | 42,003.02 | +12.23% |

Тестовите метрики в JSON остават референтни: липсва локален набор от данни, изтеглянето е недостъпно. Keras 3.16.0 е версията на записания модел; наличната локална версия не десериализира конфигурацията. Пълното изпълнение на notebook-а и GitHub Pages остават непотвърдени.
