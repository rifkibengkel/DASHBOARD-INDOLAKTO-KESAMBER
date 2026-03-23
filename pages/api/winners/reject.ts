import cors from "@/lib/cors";
import protectAPI from "@/lib/protectApi";
import { NextApiRequest, NextApiResponse } from "next";
import { getLoginSession } from "@/lib/auth";
import * as model from "./_model"
import axios from "axios";
import { send100ToMailFailed } from "@/lib/serverHelper";
import { getFewEntry } from "../validatore/_modello";

interface editParams {
    id: number
    hp: string
    voucherId: number
    status: number
    userId: number
    ktpName?: string
    ktpNumber?: string
    approve?: number
    reject?: string
    promoId?: string | number
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
    try {
        await cors(req, res)

        const session: any = await getLoginSession(req)
        if (!session) {
            return res.status(401).json({ message: "Unauthorized!" })
        }

        if (req.method !== 'POST') {
            return res.status(403).json({ message: "Forbidden!" })
        }

        const ectrd = req.body.data
        const decryp = JSON.parse(Buffer.from(ectrd, 'base64').toString('ascii'))

        const user: any = await model.getUser(session?.username)
        const params = {
            id: decryp.id,
            ktpName: decryp.ktpName,
            ktpNumber: decryp.ktpNumber,
            userId: +user?.[0]?.id || 0,
            reject: decryp.reject,
            promoId: decryp.promoId
        } as editParams
        const winner: any = await model.getWinnerFw(params.id)
        console.log(winner, "ERROR")
        if (winner.length < 1) {
            return res.status(400).send({
                message: "Invalid Winner",
                status: 400,
                data: {}
            })
        }

        const fewEntry: any = await getFewEntry(winner[0].entriesId)
        // let { name, email, id_number, userId, purchase_amount_admin, sender, rcvd_time } = fewEntry[0]
        
        // const rej = await model.rejectWinner(params.id, params.userId, Number(params.reject))
        // console.log("reject", rej)
        const approveUrl: any = await model.getValidateURLpush()
            let approve = await fetch(approveUrl[0].push, {
                method: 'POST',
                body: JSON.stringify({
                    entriesId: winner[0].entriesId,
                    invalidId: params.reject,
                    isWinner: false
                }),
                headers: {
                    'Content-Type': 'application/json',
                }
            })
            console.log("ini approve", approve)
            if (approve.status >= 400) {
                throw new Error("error")
            }
        
        return res.send({
            message: "Success",
            status: 200,
            data: {}
        })
    } catch (error) {
        console.log(error)
        return res.status(500).send({ message: "Failed", data: {} })
    }
}
export default protectAPI(handler)