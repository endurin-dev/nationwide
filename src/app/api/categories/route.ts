import { NextResponse } from "next/server";import { prisma } from "@/lib/prisma";import { isAdmin } from "@/lib/auth";
export async function GET(){return NextResponse.json(await prisma.category.findMany({where:{isActive:true},include:{children:true},orderBy:{sortOrder:"asc"}}))}
export async function POST(req:Request){if(!(await isAdmin()))return NextResponse.json({error:"Unauthorized"},{status:401});const data=await req.json();return NextResponse.json(await prisma.category.create({data:{name:data.name,slug:data.slug,parentId:data.parentId||null,description:data.description||""}}))}
