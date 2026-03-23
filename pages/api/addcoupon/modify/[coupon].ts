import mongoConnect from "@/lib/mongo";
import protectAPI from "@/lib/protectApi";
import TempCoupon from "@/models/TempCoupon";
import Coupon from "@/models/Coupon";
import { getLoginSession } from '@/lib/auth';
import { NextApiRequest, NextApiResponse } from "next";
import dayjs from "dayjs";

mongoConnect()

const reactivateCode = async (req: NextApiRequest, res: NextApiResponse) => {
    const session: any = await getLoginSession(req)
    const { method, query: { coupon } } = req
    switch(method) {
        case 'PUT': 
            try {
                const chkStatus = await TempCoupon.findOne({coupon: coupon})
                if(chkStatus.status === 0) {
                    await TempCoupon.findOneAndUpdate({coupon: coupon}, {status: 1})
                    const data = await Coupon.insertMany([{coupon: coupon, status: 0, use_date: null, is_delete: 0, created_at: new Date(), sender: "", updated_at: null, prizeId: 0, deleted_at: null, admin_add: 1}])
                    res.status(200).json({ success: true, data: data })
                } else {
                    res.status(400).json({ success: false, data: 'Cannot approve! Coupon has been added before this.' })
                }
            } catch (err) {
                console.log(err)
                res.status(400).json({ success: false, res: err })
            }
            break;
    }
}

export default protectAPI(reactivateCode)