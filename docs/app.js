
let model;
let config;
let map;
let marker;

const HOUSE_VALUE_MULTIPLIER = 100000;

const $ = id => document.getElementById(id);

const currency = value =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2
    }).format(value);


// ==============================
// Map initialization
// ==============================

function initializeMap() {
    map = L.map("map").setView([36.7, -119.5], 6);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(map);

    marker = L.marker([36.7, -119.5], {
        draggable: true
    }).addTo(map);

    map.on("click", event => {
        setCoordinates(
            event.latlng.lat,
            event.latlng.lng
        );
    });

    marker.on("dragend", () => {
        const position = marker.getLatLng();

        setCoordinates(
            position.lat,
            position.lng
        );
    });
}


function setCoordinates(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return;
    }

    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        return;
    }

    $("Latitude").value = lat.toFixed(5);
    $("Longitude").value = lng.toFixed(5);

    marker.setLatLng([lat, lng]);

    $("coordinates").textContent =
        `Latitude: ${lat.toFixed(5)} | ` +
        `Longitude: ${lng.toFixed(5)}`;
}


// ==============================
// Default values
// ==============================

function resetInputs() {
    for (const feature of config.raw_feature_names) {
        let value = config.default_values[feature];

        if (feature === "MedHouseVal") {
            value *= HOUSE_VALUE_MULTIPLIER;
        }

        $(feature).value = value;
    }

    const lat = config.default_values.Latitude;
    const lng = config.default_values.Longitude;

    marker.setLatLng([lat, lng]);

    $("coordinates").textContent =
        `Latitude: ${lat} | Longitude: ${lng}`;

    map.setView([lat, lng], 7);

    $("error-message").textContent = "";
    $("prediction").textContent = "—";
    $("uncertainty").textContent = "";
    $("base-result").textContent = "—";
    $("scenario-result").textContent = "—";
    $("scenario-change").textContent = "—";
    $("scenario-description").textContent = "";
}


// ==============================
// Read and validate inputs
// ==============================

function readInputs() {
    const raw = {};

    for (const feature of config.raw_feature_names) {
        const field = $(feature);

        if (field.value.trim() === "") {
            throw new Error(
                `Попълнете полето ${feature}.`
            );
        }

        let value = Number(field.value);

        if (!Number.isFinite(value)) {
            throw new Error(
                `Невалидна стойност за ${feature}.`
            );
        }

        if (feature === "MedHouseVal") {
            value /= HOUSE_VALUE_MULTIPLIER;
        }

        raw[feature] = value;
    }

    validateInputs(raw);

    return raw;
}


function validateInputs(raw) {
    for (const feature of config.raw_feature_names) {
        const value = raw[feature];
        const range = config.raw_feature_ranges[feature];

        if (!Number.isFinite(value)) {
            throw new Error(
                `Невалидна стойност: ${feature}.`
            );
        }

        if (value < range.min || value > range.max) {
            let min = range.min;
            let max = range.max;

            if (feature === "MedHouseVal") {
                min *= HOUSE_VALUE_MULTIPLIER;
                max *= HOUSE_VALUE_MULTIPLIER;
            }

            throw new Error(
                `${feature}: допустим диапазон ` +
                `${min.toFixed(2)} – ${max.toFixed(2)}.`
            );
        }
    }

    if (raw.AveBedrms > raw.AveRooms) {
        throw new Error(
            "Броят на спалните не може да надвишава броя на стаите."
        );
    }

    if (!Number.isInteger(raw.Population)) {
        throw new Error(
            "Населението трябва да бъде цяло число."
        );
    }
}


// ==============================
// Feature engineering
// ==============================

function preprocess(raw) {
    const features = { ...raw };

    features.BedroomRatio =
        raw.AveBedrms / Math.max(raw.AveRooms, 1e-8);

    features.RoomsPerPerson =
        raw.AveRooms / Math.max(raw.AveOccup, 1e-8);

    for (const feature of Object.keys(config.log_features)) {
        features[feature] = Math.log1p(features[feature]);
    }

    const scaled = config.feature_order.map(
        (feature, index) => {
            return (
                features[feature] - config.mean[index]
            ) / config.scale[index];
        }
    );

    return scaled;
}


// ==============================
// TensorFlow.js inference
// ==============================

async function predictScaled(scaled) {
    const input = tf.tensor2d(
        [scaled],
        [1, config.feature_order.length],
        "float32"
    );

    let output;

    try {
        output = model.execute(input, "Identity");

        const tensor = Array.isArray(output)
            ? output[0]
            : output;

        const values = await tensor.data();

        if (!Number.isFinite(values[0])) {
            throw new Error("Моделът върна невалидна прогноза.");
        }

        return values[0];

    } finally {
        input.dispose();

        if (output) {
            tf.dispose(output);
        }
    }
}


async function predictIncome(raw) {
    const scaled = preprocess(raw);

    const result = await predictScaled(scaled);

    return result * config.target_multiplier;
}


// ==============================
// Prediction display
// ==============================

async function handlePrediction(event) {
    event.preventDefault();

    $("error-message").textContent = "";
    $("predict-btn").disabled = true;

    try {
        const raw = readInputs();

        const result = await predictIncome(raw);

        $("prediction").textContent = currency(result);

        $("uncertainty").textContent =
            "RMSE върху тестовите данни: " +
            currency(config.test_metrics.rmse_usd) +
            ". Това не е гарантиран интервал на прогнозата.";

        setCoordinates(
            raw.Latitude,
            raw.Longitude
        );

    } catch (error) {
        $("error-message").textContent = error.message;
        $("prediction").textContent = "—";
        $("uncertainty").textContent = "";
        console.error(error);

    } finally {
        $("predict-btn").disabled = false;
    }
}


// ==============================
// What-if scenarios
// ==============================

const scenarios = {
    gentrification: {
        changes: {
            MedHouseVal: 3.5,
            AveOccup: 2.0
        },
        description:
            "Стойност на жилищата: $350 000. " +
            "Средна заетост: 2 души."
    },

    larger: {
        changes: {
            AveRooms: 7.0
        },
        description:
            "Средният брой стаи е променен на 7."
    },

    overcrowding: {
        changes: {
            AveOccup: 5.0
        },
        description:
            "Средният брой обитатели е променен на 5."
    },

    decline: {
        changes: {
            MedHouseVal: 0.9
        },
        description:
            "Стойността на жилищата е променена на $90 000."
    },

    newer: {
        changes: {
            HouseAge: 5.0
        },
        description:
            "Възрастта на сградите е променена на 5 години."
    }
};


async function runScenario(name) {
    const buttons = document.querySelectorAll(
        "[data-scenario]"
    );

    buttons.forEach(button => button.disabled = true);

    try {
        $("error-message").textContent = "";

        const raw = readInputs();
        const scenario = scenarios[name];

        const modified = {
            ...raw,
            ...scenario.changes
        };

        validateInputs(modified);

        const baseline = await predictIncome(raw);
        const prediction = await predictIncome(modified);

        const difference = prediction - baseline;

        const percent = baseline > 0
            ? difference / baseline * 100
            : null;

        $("base-result").textContent =
            currency(baseline);

        $("scenario-result").textContent =
            currency(prediction);

        const sign = difference >= 0 ? "+" : "";

        $("scenario-change").textContent =
            sign + currency(difference) +
            (percent === null
                ? ""
                : ` (${sign}${percent.toFixed(2)}%)`);

        $("scenario-change").style.color =
            difference >= 0 ? "#15803d" : "#dc2626";

        $("scenario-description").textContent =
            scenario.description;

    } catch (error) {
        $("error-message").textContent = error.message;
        $("scenario-description").textContent =
            "Сценарият не може да бъде изпълнен: " +
            error.message;

        $("base-result").textContent = "—";
        $("scenario-result").textContent = "—";
        $("scenario-change").textContent = "—";

        console.error(error);

    } finally {
        buttons.forEach(button => button.disabled = false);
    }
}


// ==============================
// Python / JavaScript verification
// ==============================

async function verifyModel() {
    let maxInputDifference = 0;
    let maxOutputDifference = 0;

    for (
        let i = 0;
        i < config.raw_test_examples.length;
        i++
    ) {
        const raw = config.raw_test_examples[i];

        const actualInput = preprocess(raw);

        const expectedInput =
            config.test_examples.input[i];

        for (let j = 0; j < actualInput.length; j++) {
            const difference = Math.abs(
                actualInput[j] - expectedInput[j]
            );

            maxInputDifference = Math.max(
                maxInputDifference,
                difference
            );
        }

        const actualOutput =
            await predictScaled(actualInput);

        const expectedOutput =
            config.test_examples.output[i][0];

        const difference = Math.abs(
            actualOutput - expectedOutput
        );

        maxOutputDifference = Math.max(
            maxOutputDifference,
            difference
        );

        console.log(`Test example ${i + 1}`, {
            expected: expectedOutput,
            actual: actualOutput,
            difference: difference
        });
    }

    console.log(
        "Maximum preprocessing difference:",
        maxInputDifference
    );

    console.log(
        "Maximum prediction difference:",
        maxOutputDifference
    );

    const passed =
        maxInputDifference < 0.0001 &&
        maxOutputDifference < 0.0001;

    $("verification").textContent =
        (passed
            ? "Успешна проверка на трите тестови примера."
            : "Открито е несъответствие.") +
        " Максимална разлика при preprocessing: " +
        maxInputDifference.toExponential(3) +
        ". Максимална разлика при прогнозиране: " +
        maxOutputDifference.toExponential(3) + ".";

    $("verification").style.color =
        passed ? "#15803d" : "#dc2626";

    return passed;
}


// ==============================
// Initialization
// ==============================

async function initialize() {
    try {
        initializeMap();

        await tf.setBackend("cpu");
        await tf.ready();

        console.log("TensorFlow backend:", tf.getBackend());

        const response = await fetch(
            "./model/preprocessing.json"
        );

        if (!response.ok) {
            throw new Error(
                "preprocessing.json не може да бъде зареден."
            );
        }

        config = await response.json();

        resetInputs();

        $("metric-r2").textContent =
            config.test_metrics.r2.toFixed(4);

        $("metric-mae").textContent =
            currency(config.test_metrics.mae_usd);

        $("metric-rmse").textContent =
            currency(config.test_metrics.rmse_usd);

        model = await tf.loadGraphModel("./model/model.json");
        const verified = await verifyModel();

        if (!verified) {
            throw new Error(
                "Проверката на модела е неуспешна."
            );
        }

        $("status").textContent =
            "● Моделът е зареден и проверен";

        $("status").className = "ready";

        $("predict-btn").disabled = false;
        $("reset-btn").disabled = false;

        document.querySelectorAll(
            "[data-scenario]"
        ).forEach(button => {
            button.disabled = false;
        });

    } catch (error) {
        $("status").textContent =
            "Грешка при модела: " + error.message;

        $("status").className = "failed";

        $("error-message").textContent =
            error.message;

        console.error(error);
    }
}


document.addEventListener("DOMContentLoaded", () => {
    $("prediction-form").addEventListener(
        "submit",
        handlePrediction
    );

    $("reset-btn").addEventListener(
        "click",
        resetInputs
    );

    document.querySelectorAll(
        "[data-scenario]"
    ).forEach(button => {
        button.addEventListener("click", () => {
            runScenario(button.dataset.scenario);
        });
    });

    for (const feature of ["Latitude", "Longitude"]) {
        $(feature).addEventListener("change", () => {
            const lat = Number($("Latitude").value);
            const lng = Number($("Longitude").value);

            if (marker && $("Latitude").value.trim() && $("Longitude").value.trim()) {
                setCoordinates(lat, lng);
            }
        });
    }

    initialize();
});
