import mongoConnect from "@/lib/mongo";
import protectAPI from "@/lib/protectApi";
import * as model from '../models/_model'
import Coupon from "@/models/TempCoupon";
import { getLoginSession } from '@/lib/auth';
import { NextApiRequest, NextApiResponse } from "next";

mongoConnect()

const addCoup = async (req: NextApiRequest, res: NextApiResponse) => {
    const session: any = await getLoginSession(req)
    const { method, query: { coupon } } = req
    let cop = coupon as string
    switch(method) {
        case 'PUT': 
            try {
                const isAvail = await model.checkEntry(coupon?.toString()?.toUpperCase() as unknown as string)
                if(isAvail.length < 1) {
                    const data = await Coupon.insertMany([{coupon: cop.toUpperCase(), prizeId: 0, periodeId: 0, promoId: 0, status: 0, filename:`USER-${session.id}`, created_at: new Date(), updated_at: new Date()}])
                    res.status(200).json({ success: true, data: data })
                } else {
                    res.status(400).json({ success: false, data: 'Cannot add! Coupon already created.' })
                }
            } catch (err) {
                console.log(err)
                res.status(400).json({ success: false, res: err })
            }
            break;
    }
}

export default protectAPI(addCoup)