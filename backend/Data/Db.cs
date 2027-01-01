using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace ITI_SYSTEM.Data;

public static class Db
{
    // Runs a stored procedure. Property names of args must match the parameter names.
    // Returns the first column of the first row (the new ID for inserts).
    public static async Task<object?> Proc(this DbContext db, string name, object args)
    {
        var conn = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync();
        try
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = "dbo." + name;
            cmd.CommandType = CommandType.StoredProcedure;
            foreach (var p in args.GetType().GetProperties())
            {
                var value = p.GetValue(args);
                var param = new SqlParameter("@" + p.Name, value ?? DBNull.Value);
                if (value is DataTable t) { param.SqlDbType = SqlDbType.Structured; param.TypeName = "dbo." + t.TableName; }
                cmd.Parameters.Add(param);
            }
            return await cmd.ExecuteScalarAsync();
        }
        finally { await db.Database.CloseConnectionAsync(); }
    }
}
