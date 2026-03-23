// const mongoose = require("mongoose")
import * as mongoose from "mongoose"

const couponSch = new mongoose.Schema({
    coupon: {
        type: String,
        required: false
    },
    status: {
        type: Number,
        required: false
    },
    use_date: {
        type: String,
    },
    is_delete: {
        type: Number,
        required: false
    },
    created_at: {
        type: Date,
    },
    sender: {
        type: String,
        required: false
    },
    updated_at: {
        type: Date
    },
    prizeId: {
        type: Number,
        required: true
    },
    deleted_at: {
        type: Date
    },
    admin_add: {
        type: Number
    }
    // periodeId: {
    //     type: Number,
    //     required: true
    // },
    // promoId: {
    //     type: Number,
    //     required: true
    // }
},
{ collection: "coupon" })

const db = mongoose.connection.useDb('indolakto')

const collection = db.models.coupon || db.model('coupon', couponSch)

export default collection