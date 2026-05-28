import { Request, Response } from 'express';
import pool from '../../config/db';
import { ResultSetHeader } from 'mysql2';



export const getUsers = async (
  req: Request,
  res: Response
) => {

  try {

    const [users] = await pool.query(
      'SELECT * FROM Users'
    );

    return res.status(200).json(users);

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};



export const createPlan = async (
  req: Request,
  res: Response
) => {

  try {

    const {
      name,
      monthlyQuota,
      extraChargePerUnit
    } = req.body;

    if (
      !name ||
      monthlyQuota === undefined ||
      extraChargePerUnit === undefined
    ) {
      return res.status(400).json({
        message:
          'Name, monthlyQuota and extraChargePerUnit are required'
      });
    }

    const [result] =
      await pool.execute<ResultSetHeader>(
        `INSERT INTO Plans
        (name, monthlyQuota, extraChargePerUnit)
        VALUES (?, ?, ?)`,
        [name, monthlyQuota, extraChargePerUnit]
      );

    return res.status(201).json({
      message: 'Plan created successfully',
      planId: result.insertId
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};