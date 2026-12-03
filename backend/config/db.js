const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(
            process.env.MONGO_URI
        );

        console.log(
            `MongoDB Connected: $DIL0`
        );
    } catch (error) {
        console.error(
            `MongoDB Error: $DIL1`
        );

        process.exit(1);
    }
};

module.exports = connectDB;