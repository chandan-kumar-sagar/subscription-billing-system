import { Request, Response } from 'express';
import pool from '../../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';


// CREATE USER
export const createUser = async (req: Request, res: Response) => {
  try {

    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: 'Name is required'
      });
    }

    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO Users (name) VALUES (?)',
      [name]
    );

    return res.status(201).json({
      message: 'User created successfully',
      userId: result.insertId
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};


// SUBSCRIBE USER
export const subscribeUser = async (req: Request, res: Response) => {
  try {

    const { userId, planId } = req.body;

    if (!userId || !planId) {
      return res.status(400).json({
        message: 'userId and planId are required'
      });
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO Subscriptions 
      (userId, planId, startDate, isActive)
      VALUES (?, ?, CURRENT_DATE(), TRUE)`,
      [userId, planId]
    );

    return res.status(201).json({
      message: 'Subscription created successfully',
      subscriptionId: result.insertId
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};


// RECORD USAGE
export const recordUsage = async (req: Request, res: Response) => {
  try {

    const { userId, action, usedUnits } = req.body;

    if (!userId || !action || usedUnits === undefined) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    // insert usage
    await pool.execute(
      `INSERT INTO UsageRecords 
      (userId, action, usedUnits)
      VALUES (?, ?, ?)`,
      [userId, action, usedUnits]
    );

    // get active plan
    const [planData] = await pool.execute<RowDataPacket[]>(
      `SELECT p.*
       FROM Subscriptions s
       JOIN Plans p ON s.planId = p.id
       WHERE s.userId = ? AND s.isActive = TRUE
       LIMIT 1`,
      [userId]
    );

    if (planData.length === 0) {
      return res.status(404).json({
        message: 'No active plan found'
      });
    }

    const plan = planData[0];

    // total usage
    const [usageData] = await pool.execute<RowDataPacket[]>(
      `SELECT SUM(usedUnits) AS totalUsed
       FROM UsageRecords
       WHERE userId = ?
       AND MONTH(createdAt) = MONTH(CURRENT_DATE())
       AND YEAR(createdAt) = YEAR(CURRENT_DATE())`,
      [userId]
    );

    const totalUsed = usageData[0].totalUsed || 0;

    const remainingUnits = plan.monthlyQuota - totalUsed;

    return res.status(201).json({
      totalUsed,
      remainingUnits,
      plan: {
        name: plan.name,
        monthlyQuota: plan.monthlyQuota
      }
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};


// GET CURRENT USAGE
export const getCurrentUsage = async (req: Request, res: Response) => {
  try {

    const userId = req.params.id;

    const [planData] = await pool.execute<RowDataPacket[]>(
      `SELECT p.*
       FROM Subscriptions s
       JOIN Plans p ON s.planId = p.id
       WHERE s.userId = ? AND s.isActive = TRUE
       LIMIT 1`,
      [userId]
    );

    if (planData.length === 0) {
      return res.status(404).json({
        message: 'No active plan found'
      });
    }

    const plan = planData[0];

    const [usageData] = await pool.execute<RowDataPacket[]>(
      `SELECT SUM(usedUnits) AS totalUsed
       FROM UsageRecords
       WHERE userId = ?
       AND MONTH(createdAt) = MONTH(CURRENT_DATE())
       AND YEAR(createdAt) = YEAR(CURRENT_DATE())`,
      [userId]
    );

    const totalUsed = usageData[0].totalUsed || 0;

    const remainingUnits = plan.monthlyQuota - totalUsed;

    return res.status(200).json({
      totalUsed,
      remainingUnits,
      plan: {
        name: plan.name,
        monthlyQuota: plan.monthlyQuota
      }
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};


// BILLING SUMMARY
export const getBillingSummary = async (req: Request, res: Response) => {
  try {

    const userId = req.params.id;

    const [planData] = await pool.execute<RowDataPacket[]>(
      `SELECT p.*
       FROM Subscriptions s
       JOIN Plans p ON s.planId = p.id
       WHERE s.userId = ? AND s.isActive = TRUE
       LIMIT 1`,
      [userId]
    );

    if (planData.length === 0) {
      return res.status(404).json({
        message: 'No active plan found'
      });
    }

    const plan = planData[0];

    const [usageData] = await pool.execute<RowDataPacket[]>(
      `SELECT SUM(usedUnits) AS totalUsed
       FROM UsageRecords
       WHERE userId = ?
       AND MONTH(createdAt) = MONTH(CURRENT_DATE())
       AND YEAR(createdAt) = YEAR(CURRENT_DATE())`,
      [userId]
    );

    const totalUsed = usageData[0].totalUsed || 0;

    let extraUnits = 0;
    let extraCharges = 0;

    if (totalUsed > plan.monthlyQuota) {

      extraUnits = totalUsed - plan.monthlyQuota;

      extraCharges =
        extraUnits * plan.extraChargePerUnit;
    }

    return res.status(200).json({
      totalUsed,
      quota: plan.monthlyQuota,
      extraUnits,
      extraCharges,
      planName: plan.name
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};