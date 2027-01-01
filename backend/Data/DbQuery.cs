using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace ITI_SYSTEM.Data;

public static class DbQuery
{
    // BranchID -> branchId, Name -> name
    static string Key(string column)
    {
        var key = char.ToLowerInvariant(column[0]) + column[1..];
        return key.EndsWith("ID") ? key[..^2] + "Id" : key;
    }

    public static async Task<Dictionary<string, object?>?> One(this DbContext db, string name, object? args = null) =>
        (await db.Query(name, args))[0].FirstOrDefault();

    public static async Task<bool> Teaches(this DbContext db, int instructor, int? course) =>
        (await db.Query("SP_SelectTeaches"))[0].Any(t => (int)t["instructorId"]! == instructor && (int)t["courseId"]! == course);

    // Runs a stored procedure and returns every result set. Column aliases become JSON keys.
    public static async Task<List<List<Dictionary<string, object?>>>> Query(this DbContext db, string name, object? args = null)
    {
        var conn = db.Database.GetDbConnection();
        await db.Database.OpenConnectionAsync();
        try
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = "dbo." + name;
            cmd.CommandType = CommandType.StoredProcedure;
            foreach (var p in args?.GetType().GetProperties() ?? [])
                cmd.Parameters.Add(new SqlParameter("@" + p.Name, p.GetValue(args) ?? DBNull.Value));
            var sets = new List<List<Dictionary<string, object?>>>();
            using var reader = await cmd.ExecuteReaderAsync();
            do
            {
                var rows = new List<Dictionary<string, object?>>();
                while (await reader.ReadAsync())
                    rows.Add(Enumerable.Range(0, reader.FieldCount).ToDictionary(i => Key(reader.GetName(i)), i => reader.IsDBNull(i) ? null : (object?)reader.GetValue(i)));
                if (reader.FieldCount > 0) sets.Add(rows);
            } while (await reader.NextResultAsync());
            return sets;
        }
        finally { await db.Database.CloseConnectionAsync(); }
    }
}
