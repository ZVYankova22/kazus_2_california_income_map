
<div align="center">

# 🗺️ California Income Map

### Machine Learning · Neural Networks · Social Policies

Прогнозиране на медианния доход в Калифорния
чрез многослойна невронна мрежа и интерактивна карта.

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![Keras](https://img.shields.io/badge/Keras-D00000?style=for-the-badge&logo=keras&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white)

![R2](https://img.shields.io/badge/R²-0.8178-5143BC?style=flat-square)
![Dataset](https://img.shields.io/badge/Dataset-20%2C640_observations-5143BC?style=flat-square)
![Methodology](https://img.shields.io/badge/Methodology-CRISP--DM-5143BC?style=flat-square)

---

**Казус №2 — Социални политики**

Курс: Изкуствени невронни мрежи

**Жаклин Янкова · Стефан Радев**

2026

</div>

## 📌 Съдържание

- [За проекта](#за-проекта)
- [Функционалности](#функционалности)
- [Набор от данни](#набор-от-данни)
- [Методология](#методология)
- [Обработка на данните](#обработка-на-данните)
- [Архитектура на модела](#архитектура-на-модела)
- [Резултати](#резултати)
- [Сценарии](#сценарии)
- [Технологии](#технологии)
- [Структура на проекта](#структура-на-проекта)
- [Стартиране](#стартиране)
- [Ограничения](#ограничения)
- [Екип](#екип)

---

## За проекта

**California Income Map** е Machine Learning проект,
който използва многослойна невронна мрежа (MLP)
за прогнозиране на медианния доход на домакинствата
в различни райони на Калифорния.

Проектът разглежда потребностите на регионална
агенция за социално подпомагане, която анализира
географски и социално-икономически различия.

Основната цел е създаването на достъпен аналитичен
инструмент, който подпомага вземането на
информирани решения.

### Критерий за успех

Постигане на коефициент на детерминация:

**R² ≥ 0.70**

Внедреният модел има отчетен резултат
**R² = 0.8178** върху тестовите данни.

---

## Функционалности

- Интерактивна карта на Калифорния.
- Избор на географски координати.
- Въвеждане на осем жилищни и демографски признака.
- Прогнозиране на медианния доход в USD.
- Автоматична предварителна обработка на данните.
- Пет интерактивни сценария „Какво ако“.
- Визуализация на архитектурата на невронната мрежа.
- Информация за качеството и ограниченията на модела.
- Автоматична проверка на референтните прогнози.
- Изпълнение на модела директно в браузъра.

Приложението не изисква собствен backend сървър
за генериране на прогнозите.

---

## Набор от данни

Използваният набор е
[California Housing Dataset](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_california_housing.html),
базиран на данни от преброяването през 1990 г.

| Характеристика | Стойност |
| :--- | ---: |
| Общ брой наблюдения | 20 640 |
| Оригинални входни признаци | 8 |
| Признаци след обработка | 10 |
| Обучаващи наблюдения | 14 448 |
| Валидационни наблюдения | 3 096 |
| Тестови наблюдения | 3 096 |
| Random seed | 42 |

### Входни признаци

| Признак | Описание |
| :--- | :--- |
| HouseAge | Медианна възраст на сградите |
| AveRooms | Среден брой стаи |
| AveBedrms | Среден брой спални |
| Population | Население |
| AveOccup | Среден брой обитатели |
| Latitude | Географска ширина |
| Longitude | Географска дължина |
| MedHouseVal | Медианна стойност на жилищата |

**Целева променлива:** `MedInc` — медианен доход,
изразен в единици от 10 000 USD.

---

## Методология

Проектът следва шестте фази на **CRISP-DM**.

```mermaid
flowchart LR
    A["Business<br/>Understanding"]
    B["Data<br/>Understanding"]
    C["Data<br/>Preparation"]
    D["Modeling"]
    E["Evaluation"]
    F["Deployment"]

    A --> B --> C --> D --> E --> F

    classDef phase fill:#5143BC,color:#fff,stroke:#39308F
    class A,B,C,D,E,F phase
```

| Фаза | Дейност |
| :--- | :--- |
| 01 — Business Understanding | Дефиниране на проблема и критерия за успех |
| 02 — Data Understanding | Проучвателен анализ и визуализации |
| 03 — Data Preparation | Почистване, трансформации и feature engineering |
| 04 — Modeling | Обучение и сравнение на архитектури |
| 05 — Evaluation | Оценка, анализ на грешките и сценарии |
| 06 — Deployment | Експорт и интегриране в уеб приложение |

---

## Обработка на данните

### Разделяне на данните

| Множество | Процент |
| :--- | ---: |
| Training | 70% |
| Validation | 15% |
| Testing | 15% |

### Feature Engineering

Конструирани са два допълнителни признака:

```python
BedroomRatio = AveBedrms / max(AveRooms, 1e-8)

RoomsPerPerson = AveRooms / max(AveOccup, 1e-8)
```

Логаритмична трансформация `log1p` се прилага върху:

- Population
- AveOccup
- AveRooms
- AveBedrms

След това всички признаци се стандартизират
чрез `StandardScaler`, обучен единствено
върху тренировъчното множество.

Параметрите за обработка се съхраняват
в `preprocessing.json`.

---

## Архитектура на модела

Изследвани са три различни архитектури
на многослойни невронни мрежи.

| Модел | Скрити слоеве | Параметри |
| :--- | :--- | ---: |
| Architecture A | Dense 128 | 1 537 |
| Architecture B | Dense 64, 32, 16 | 3 329 |
| Architecture C | Dense 128, 64 + регуляризация | 10 241 |

### Финален модел — Architecture C

```mermaid
flowchart TD
    A["Input — 10 features"]
    B["Dense — 128 neurons / ReLU"]
    C["BatchNormalization"]
    D["Dropout — 0.1"]
    E["Dense — 64 neurons / ReLU"]
    F["Dropout — 0.1"]
    G["Output — 1 neuron / Linear"]

    A --> B --> C --> D --> E --> F --> G

    classDef layer fill:#EDE9FE,color:#312E81,stroke:#A5A0E8
    classDef output fill:#5143BC,color:#fff,stroke:#39308F
    class A,B,C,D,E,F layer
    class G output
```

| Конфигурация | Стойност |
| :--- | :--- |
| Model type | Multilayer Perceptron |
| Optimizer | Adam |
| Loss function | Mean Squared Error |
| Hidden activation | ReLU |
| Output activation | Linear |
| Dropout | 0.1 |
| Total parameters | 10 241 |
| Regularization | BatchNormalization, Dropout |
| Training strategy | EarlyStopping |

---

## Резултати

### Сравнение на архитектурите

Резултати от записаните валидационни експерименти:

| Модел | MAE | RMSE | R² |
| :--- | ---: | ---: | ---: |
| Architecture A | 0.5586 | 0.7930 | 0.8171 |
| Architecture B | 0.5653 | 0.7983 | 0.8147 |
| **Architecture C** | **0.5642** | **0.7843** | **0.8211** |

Architecture C е избрана поради най-ниската
валидационна RMSE.

### Внедрен модел

| Метрика | Стойност |
| :--- | ---: |
| R² | **0.8178** |
| MAE | **$5 671.71** |
| RMSE | **$8 198.08** |

Резултатите са отчетени в конфигурацията
на внедрения модел.

### Проверка в браузъра

| Проверка | Резултат |
| :--- | ---: |
| Успешни референтни примери | 3/3 |
| Максимална разлика при preprocessing | 1.741 × 10⁻⁶ |
| Максимална разлика при прогнозиране | 2.384 × 10⁻⁶ |
| TensorFlow.js backend | CPU |

Прогнозите в браузъра възпроизвеждат
референтните прогнози от Python
с максимална разлика около 0.024 USD.

---

## Сценарии

Приложението позволява изследване на прогнозата
при промяна на жилищните характеристики.

**Базова прогноза: $37 427.38**

| Сценарий | Прогноза | Промяна |
| :--- | ---: | ---: |
| Джентрификация | $48 201.89 | +28.79% |
| По-големи жилища | $51 251.93 | +36.94% |
| Пренаселеност | $37 360.62 | −0.18% |
| Спад на цените | $26 291.49 | −29.75% |
| По-нови сгради | $42 003.02 | +12.23% |

Сценариите показват статистически зависимости
в модела, а не доказани причинно-следствени връзки.

---

## Технологии

### Machine Learning

- Python
- NumPy
- Pandas
- Scikit-learn
- TensorFlow
- Keras
- Matplotlib
- Jupyter Notebook

### Web Development

- HTML5
- CSS3
- JavaScript
- Flask
- TensorFlow.js
- Leaflet
- OpenStreetMap

### Version Control & Deployment

- Git
- GitHub
- Flask за локално стартиране; GitHub Pages може да публикува статичната директория `docs/`

---

## Структура на проекта

```text
CaliforniaIncomeMap/
│
├── kazus_2_california_income_map.ipynb
├── app.py
├── decision_log.md
├── requirements.txt
├── prepare_web.py
├── README.md
├── .gitignore
│
├── california_income_map/
│   ├── model.keras
│   ├── saved_model/
│   └── web/
│       ├── model.json
│       ├── preprocessing.json
│       └── group1-shard1of1.bin
│
└── docs/
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── assets/
    │   └── pipeline.svg
    └── model/
        ├── model.json
        ├── preprocessing.json
        └── group1-shard1of1.bin
```

---

## Стартиране

### 1. Подготовка на проекта

Отворете главната директория на проекта
в терминал и инсталирайте зависимостите:

```bash
python -m pip install -r requirements.txt
```

### 2. Стартиране на уеб приложението

```bash
python app.py
```

Отворете в браузъра:

**http://localhost:5000**

Flask обслужва интерфейса и статичните файлове; прогнозите
продължават да се изчисляват в браузъра. Не е необходимо
повторно обучение на модела.

Необходима е интернет връзка за зареждане
на външните библиотеки и картографските плочки.

### 3. Работа с Jupyter Notebook

Създаване на виртуална среда:

```bash
python -m venv .venv
```

Активиране под Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Инсталиране на зависимостите:

```bash
python -m pip install -r requirements.txt
```

Стартиране на Jupyter:

```bash
python -m jupyter notebook
```

За възпроизвеждане на финалната оценка
използвайте записания обучен модел.

Повторното обучение може да доведе
до различни резултати.

---

## Път на данните

```mermaid
flowchart TD
    A["User Input — 8 features"]
    B["Input Validation"]
    C["Feature Engineering — 10 features"]
    D["Logarithmic Transformation"]
    E["StandardScaler"]
    F["TensorFlow.js / MLP"]
    G["Prediction × 10 000"]
    H["Median Income — USD"]

    A --> B --> C --> D --> E --> F --> G --> H

    classDef step fill:#EDE9FE,color:#312E81,stroke:#A5A0E8
    classDef result fill:#5143BC,color:#fff,stroke:#39308F
    class A,B,C,D,E,F,G step
    class H result
```

---

## Ограничения

> [!IMPORTANT]
> Моделът е обучен върху исторически данни
> от 1990 г. и не предоставя актуална оценка
> на доходите в Калифорния.

- Данните обхващат единствено Калифорния.
- Моделът не отчита всички икономически
  и социални фактори.
- Възможни са значителни грешки при нетипични
  комбинации от входни признаци.
- RMSE е обща тестова метрика, а не гарантиран
  интервал за индивидуална прогноза.
- Картата избира координати, но не извлича
  автоматично жилищни характеристики.
- Моделът не трябва да бъде използван
  като единствено основание за разпределяне
  на социални помощи.

Проектът е предназначен за образователни
и аналитични цели.

---

## Бъдещо развитие

- Обучение с актуални социално-икономически данни.
- Оптимизация на хиперпараметрите.
- Изследване на допълнителни архитектури.
- Подобряване на оценката на несигурността.
- Анализ на регионалните грешки.
- Интегриране на актуални географски данни.
- Периодично наблюдение на качеството на модела.

---

## Научни източници

1. Gorishniy, Y., Rubachev, I., Khrulkov, V.,
   & Babenko, A. (2021).
   [Revisiting Deep Learning Models for Tabular Data](https://arxiv.org/abs/2106.11959).
   NeurIPS 2021.

2. Pace, R. K., & Barry, R. (1997).
   Sparse spatial autoregressions.
   Statistics & Probability Letters, 33(3), 291–297.

3. [California Housing Dataset](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.fetch_california_housing.html)

4. [TensorFlow.js Documentation](https://www.tensorflow.org/js)

5. [Keras Documentation](https://keras.io/)

6. [Leaflet Documentation](https://leafletjs.com/)

---

## Екип

| Участник |
| :--- |
| Жаклин Янкова |
| Стефан Радев |

**Курс:** Изкуствени невронни мрежи

**Казус:** №2 — Социални политики

**Година:** 2026

---

<div align="center">

### California Income Map

*From housing data to meaningful insights.*

Machine Learning · Data Science · Web Development

</div>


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
