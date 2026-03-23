import mongoConnect from "@/lib/mongo";
import protectAPI from "@/lib/protectApi";
import TempCoupon from "@/models/TempCoupon";
import Coupon from "@/models/TempCoupon";
import { NextApiRequest, NextApiResponse } from "next";

mongoConnect()

const chkCouponRe = async (req: NextApiRequest, res: NextApiResponse) => {
    const { method, query: { coupon } } = req

    switch(method) {
        case 'GET':
            try {
                let data
                data = await TempCoupon.findOne({coupon: coupon})
                if(!data) {
                    data = await Coupon.findOne({coupon: coupon})
                }
                res.status(200).json({ success: true, data: data })
            } catch (err) {
                res.status(400).json({ success: false, res: err })
            }
            break;
    }
}

export default protectAPI(chkCouponRe)