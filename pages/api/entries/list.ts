import type { NextApiRequest, NextApiResponse } from 'next'
import { getLoginSession } from '@/lib/auth';
import { pagination, titleCase } from "@/lib/serverHelper";
import * as model from "./_model";
import protectAPI from "../../../lib/protectApi";
import Cors from "../../../lib/cors";
import { IPagination } from "../../../interfaces/entries.interface";

export const detailEnt = async (id: any) => {
    try {
        const data: any = await model.detail(id);
        const imgs: any = await model.getImgs(id);
        const variantData: any = await model.variantsDetail(id);
        let datas = {
            entries: data,
            url: imgs,
            variants: variantData
        }
        return datas
    } catch(err) {
        return {
            error: {
                type: 'error',
                message: 'error',
                description: 'ERROR'
            }
        }
    }
}

export async function getData(param: IPagination) {
    const row = param.row ? Number(param.row) : 10
    const page = param.page ? Number(param.page) : 0
    const key = param.key ? param.key : ""
    const direction = param.direction ? param.direction : ""
    const column = param.column ? param.column : ""
    const startDate = param.startDate ? param.startDate : ""
    const endDate = param.endDate ? param.endDate : ""
    const isValid = param.isValid ? param.isValid : ""
    const isValidAdmin = param.isValidAdmin ? param.isValidAdmin : ""
    const isApprovedAdmin = param.isApprovedAdmin ? param.isApprovedAdmin : ""
    const media = param.media ? param.media : ""
    const storeId = param.storeId ? param.storeId : ""
    const type = param.type || ""
    
    let params = {
        isValid,
        isValidAdmin,
        isApprovedAdmin,
        media,
        startDate,
        endDate,
        row,
        limit: 0,
        key,
        direction,
        column,
        type,
        storeId
    } as IPagination

    const tableRdr = await model.TableRender()

    const tabling: any = [{
        key: 'no',
        title: 'No',
        dataIndex: 'no',
        sorter: false,
    }]

    tableRdr.length > 0 ? Object.keys(tableRdr[0]).filter((item: any) => item !== 'id' && item !== 'attachments').map((item: any, indx: any) => 
        tabling.push({
        key: indx,
        title: titleCase(item),
        dataIndex: item,
        sorter: true
        })
    ) : tabling.push({
        key: '5',
        title: "Columns",
        dataIndex: "columns",
        sorter: true
    })

    if(!startDate || !endDate) {
        return {
            tabling: tabling,
            dataPerPage: 0,
            currentPage: 0,
            totalData: 0,
            totalPage: 0,
            data: [],
            key: null
        }
    }
    const total: any = await model.countAll2(params);

    const paginations = await pagination(page, row, total[0]?.total_all ?? 0);
    params.limit = paginations.query ?? 0

    const dataList: any = await model.list2(params);

    return {
        tabling: tabling,
        dataPerPage: paginations.dataPerPage,
        currentPage: paginations.currentPage,
        totalData: paginations.totalData,
        totalPage: paginations.totalPage,
        data: dataList,
        key: null
    }
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
    try {
        await Cors(req, res)

        const session: any = await getLoginSession(req)
        if (!session) {
            return res.status(401).json({message: "Unauthorized!"})
        }

        if (req.method !== 'GET') {
            return res.status(403).json({message: "Forbidden!"})
        }

        const {row, key, direction, column, page, startDate, endDate, isValid, isValidAdmin, isApprovedAdmin, storeId, media, type} = req.query

        let params = {
            row,
            key,
            direction,
            column,
            page,
            startDate,
            endDate,
            media,
            isValid,
            isValidAdmin,
            isApprovedAdmin,
            storeId,
            type
        } as IPagination

        const data = await getData(params)

        return res.json(data)
    } catch (err: any) {
        console.log(err)
        res.status(500).json({message: err.message})
    }
}

export default protectAPI(handler);
