# RecipeController (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/RecipeController.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `RecipeController : BaseNetLogic`
- Export methods: `ApplyFromDB`, `ApplyFromEditModel`, `Delete`, `Export`, `Import`, `LoadFromPLC`, `SaveToDB`, `SelectFromDB`
- Lifecycle overrides: `Start`, `Stop`
- Part 1 of 4: the class continues in the next page.

```csharp
#region Using directives
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using FTOptix.Core;
using FTOptix.HMIProject;
using FTOptix.NetLogic;
using FTOptix.Recipe;
using FTOptix.Store;
using UAManagedCore;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;
using OpcUa = UAManagedCore.OpcUa;

#endregion

public class RecipeController : BaseNetLogic
{

    public override void Start()
    {
        variableSynchronizer = new RemoteVariableSynchronizer();

        ApplyFromDBTrigger = LogicObject.GetVariable("ApplyFromDBTrigger");
        if (ApplyFromDBTrigger != null)
            variableSynchronizer.Add(ApplyFromDBTrigger);

        ApplyFromEditModelTrigger = LogicObject.GetVariable("ApplyFromEditModelTrigger");
        if (ApplyFromEditModelTrigger != null)
            variableSynchronizer.Add(ApplyFromEditModelTrigger);

        DeleteTrigger = LogicObject.GetVariable("DeleteTrigger");
        if (DeleteTrigger != null)
            variableSynchronizer.Add(DeleteTrigger);

        ExportTrigger = LogicObject.GetVariable("ExportTrigger");
        if (ExportTrigger != null)
            variableSynchronizer.Add(ExportTrigger);

        ImportTrigger = LogicObject.GetVariable("ImportTrigger");
        if (ImportTrigger != null)
            variableSynchronizer.Add(ImportTrigger);

        LoadFromPLCTrigger = LogicObject.GetVariable("LoadFromPLCTrigger");
        if (LoadFromPLCTrigger != null)
            variableSynchronizer.Add(LoadFromPLCTrigger);

        SaveToDBTrigger = LogicObject.GetVariable("SaveToDBTrigger");
        if (SaveToDBTrigger != null)
            variableSynchronizer.Add(SaveToDBTrigger);

        SelectFromDBTrigger = LogicObject.GetVariable("SelectFromDBTrigger");
        if (SelectFromDBTrigger != null)
            variableSynchronizer.Add(SelectFromDBTrigger);
    }

    public override void Stop()
    {
        lock (lockObject)
        {
            task?.Dispose();
        }
    }

    [ExportMethod]
    public void SelectFromDB(string RecipeName, CopyErrorPolicy ErrorPolicy)
    {
        if (SelectFromDBTrigger != null)
            SelectFromDBTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        string name = RecipeName;
        if (string.IsNullOrEmpty(RecipeName))
        {
            name = GetRecipeName();
            if (string.IsNullOrEmpty(name))
            {
                SetFeedback(2, GetLocalizedTextString("RecipeControllerEmptyRecipeName"));
                return;
            }
        }

        var editModelNode = schema.GetObject("EditModel");
        if (editModelNode == null)
            return;

        schema.CopyFromStoreRecipe(name, editModelNode.NodeId, ErrorPolicy);
    }

    [ExportMethod]
    public void SaveToDB(string RecipeName, CopyErrorPolicy ErrorPolicy)
    {
        if (SaveToDBTrigger != null)
            SaveToDBTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        string name = RecipeName;
        if (string.IsNullOrEmpty(RecipeName))
        {
            name = GetRecipeName();
            if (string.IsNullOrEmpty(name))
            {
                SetFeedback(2, GetLocalizedTextString("RecipeControllerEmptyRecipeName"));
                return;
            }
        }

        try
        {
            var store = GetRecipeStore(schema);
            var editModel = GetEditModel(schema);

            if (store != null && editModel != null)
            {
                if (RecipeExistsInStore(store, schema, name))
                {
                    // Save Recipe
                    schema.CopyToStoreRecipe(editModel.NodeId, name, ErrorPolicy);
                    SetFeedback(1, $"{GetLocalizedTextString("RecipeControllerRecipe")} {name} {GetLocalizedTextString("RecipeControllerSaved")}");
                }
                else
                {
                    // Create recipe
                    schema.CreateStoreRecipe(name);
                    // Save Recipe
                    schema.CopyToStoreRecipe(editModel.NodeId, name, ErrorPolicy);
                    SetFeedback(1, $"{GetLocalizedTextString("RecipeControllerRecipe")} {name} {GetLocalizedTextString("RecipeControllerCreatedAndSaved")}");
                }
            }
        }
        catch (Exception e)
        {
            SetFeedback(2, e.Message);
        }
    }

    [ExportMethod]
    public void Delete(string RecipeName)
    {
        if (DeleteTrigger != null)
            DeleteTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        string name = RecipeName;
        if (string.IsNullOrEmpty(RecipeName))
        {
            name = GetRecipeName();
            if (string.IsNullOrEmpty(name))
            {
                SetFeedback(2, GetLocalizedTextString("RecipeControllerEmptyRecipeName"));
                return;
            }
        }

        try
        {
            schema.DeleteStoreRecipe(name);
            SetFeedback(1, $"{GetLocalizedTextString("RecipeControllerRecipe")} {name} {GetLocalizedTextString("RecipeControllerDeleted")}");
        }
        catch (Exception e)
        {
            SetFeedback(2, e.Message);
        }
    }

    [ExportMethod]
    public void LoadFromPLC(CopyErrorPolicy ErrorPolicy)
    {
        if (LoadFromPLCTrigger != null)
            LoadFromPLCTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        try
        {
            var editModel = GetEditModel(schema);
            if (editModel != null)
            {
                schema.Copy(schema.TargetNode, editModel.NodeId, ErrorPolicy);
                SetFeedback(1, GetLocalizedTextString("RecipeControllerRecipeLoaded"));
            }
        }
        catch (Exception e)
        {
            SetFeedback(2, e.Message);
        }
    }

    [ExportMethod]
    public void ApplyFromEditModel(CopyErrorPolicy ErrorPolicy)
    {
        if (ApplyFromEditModelTrigger != null)
            ApplyFromEditModelTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        try
        {
            var editModel = GetEditModel(schema);
            if (editModel != null)
            {
                schema.CopyFromEditModel(editModel.NodeId, schema.TargetNode, ErrorPolicy);
                SetFeedback(1, GetLocalizedTextString("RecipeControllerRecipeApplied"));
            }
        }
        catch (Exception e)
        {
            SetFeedback(2, e.Message);
        }
    }

    [ExportMethod]
    public void ApplyFromDB(string RecipeName, CopyErrorPolicy ErrorPolicy)
    {
        if (ApplyFromDBTrigger != null)
            ApplyFromDBTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        string name = RecipeName;
        if (string.IsNullOrEmpty(RecipeName))
        {
            name = GetRecipeName();
            if (string.IsNullOrEmpty(name))
            {
                SetFeedback(2, GetLocalizedTextString("RecipeControllerEmptyRecipeName"));
                return;
            }
        }

        try
        {
            schema.CopyFromStoreRecipe(name, schema.TargetNode, ErrorPolicy);
            SetFeedback(1, GetLocalizedTextString("RecipeControllerRecipeApplied"));
            LogicObject.GetVariable("LastAppliedRecipe").SetValueNoPermissions(name);
        }
        catch (Exception e)
        {
            SetFeedback(2, e.Message);
        }
    }

    [ExportMethod]
    public void Export()
    {
        if (ExportTrigger != null)
            ExportTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        string csvPath = GetCSVFilePath();

        if (string.IsNullOrEmpty(csvPath))
        {
            SetFeedback(2, "Unable to export recipes: please specify the output CSV file");
            return;
        }

        char separator = GetSeparator();
        if (separator == '.')
        {
            SetFeedback(2, "Unable to import recipes: CSV separator " + separator + " is not supported");
            return;
        }

        bool wrapFields = GetWrapFields();

        var storeObject = GetStoreObject(schema);
        if (storeObject == null)
        {
            SetFeedback(2, "Unable to export recipes to CSV file: Store object not found");
            return;
        }

        string tableName = GetTableName(schema);

        // Retrieve all recipes from table
        string selectQuery = "SELECT * FROM \"" + tableName + "\"";
        storeObject.Query(selectQuery, out string[] header, out object[,] resultSet);

```

